import { defineStore } from 'pinia'

export const useBenchmarksStore = defineStore('benchmarks', {
  state: () => ({
    models: [],
    loadError: null,
  }),

  getters: {
    latestRunByModel: (state) => (id) => {
      const model = state.models.find(m => m.id === id)
      if (!model || model.runs.length === 0) return null
      return [...model.runs].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
    },
    modelsByTier: (state) => (tier) => state.models.filter(m => m.tier === tier),
  },

  actions: {
    async loadBaselines() {
      try {
        const res = await fetch('/data/baselines.json')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        this.models = data.models ?? []
        this.loadError = null
      } catch (e) {
        this.loadError = e.message
      }
    },

    addModel(model) {
      this.models.push(model)
    },

    updateModel(id, patch) {
      const idx = this.models.findIndex(m => m.id === id)
      if (idx === -1) return
      this.models[idx] = { ...this.models[idx], ...patch }
    },

    deleteModel(id) {
      this.models = this.models.filter(m => m.id !== id)
    },

    addRun(modelId, run) {
      const model = this.models.find(m => m.id === modelId)
      if (!model) { console.warn(`addRun: model "${modelId}" not found`); return }
      model.runs.push(run)
    },
  },
})
