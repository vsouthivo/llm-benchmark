<template>
  <div class="models-view">
    <div class="models-view__header">
      <h2>Model Registry</h2>
      <button class="btn btn-primary" @click="openAdd">+ Add Model</button>
    </div>

    <div v-if="store.loadError" class="error-banner">
      Failed to load baselines: {{ store.loadError }}
      <button class="btn btn-ghost" @click="store.loadBaselines()">Retry</button>
    </div>

    <div v-if="store.models.length === 0" class="placeholder-msg">
      No models yet. Add your first model to get started.
    </div>

    <div class="models-grid">
      <ModelCard
        v-for="model in store.models"
        :key="model.id"
        :model="model"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Add / Edit Modal -->
    <div v-if="modal.open" class="modal-overlay" @click.self="closeModal">
      <div class="modal card">
        <h3>{{ modal.isEdit ? 'Edit Model' : 'Add Model' }}</h3>
        <form @submit.prevent="submitModal" class="modal-form">
          <label>
            Name *
            <input v-model="form.name" required placeholder="Llama 3 8B Base" />
          </label>
          <label>
            Tier *
            <select v-model="form.tier" required>
              <option value="base">Base</option>
              <option value="fine-tuned">Fine-tuned</option>
              <option value="rag">RAG</option>
              <option value="graphrag">GraphRAG</option>
            </select>
          </label>
          <label>
            Tags (comma-separated)
            <input v-model="form.tagsRaw" placeholder="ollama, llama3" />
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-ghost" @click="closeModal">Cancel</button>
            <button type="submit" class="btn btn-primary">
              {{ modal.isEdit ? 'Save' : 'Add' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useBenchmarksStore } from '../stores/benchmarks.js'
import ModelCard from '../components/ModelCard.vue'

const store = useBenchmarksStore()

const modal = reactive({ open: false, isEdit: false, editId: null })
const form  = reactive({ name: '', tier: 'base', tagsRaw: '' })

function openAdd() {
  form.name = ''; form.tier = 'base'; form.tagsRaw = ''
  modal.isEdit = false; modal.editId = null; modal.open = true
}

function openEdit(model) {
  form.name = model.name; form.tier = model.tier
  form.tagsRaw = model.tags.join(', ')
  modal.isEdit = true; modal.editId = model.id; modal.open = true
}

function closeModal() { modal.open = false }

function submitModal() {
  const tags = form.tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
  if (modal.isEdit) {
    store.updateModel(modal.editId, { name: form.name, tier: form.tier, tags })
  } else {
    store.addModel({ id: crypto.randomUUID(), name: form.name, tier: form.tier, tags, runs: [] })
  }
  closeModal()
}

function handleDelete(id) {
  if (confirm('Delete this model and all its runs?')) store.deleteModel(id)
}
</script>

<style scoped>
.models-view { display: flex; flex-direction: column; gap: 20px; }
.models-view__header { display: flex; justify-content: space-between; align-items: center; }
.models-view__header h2 { font-size: 1.4rem; font-weight: 700; }
.models-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }

.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.4);
  display: flex; align-items: center; justify-content: center; z-index: 50;
}
.modal { min-width: 360px; max-width: 480px; width: 100%; }
.modal h3 { margin-bottom: 16px; font-size: 1.1rem; font-weight: 700; }
.modal-form { display: flex; flex-direction: column; gap: 12px; }
.modal-form label { display: flex; flex-direction: column; gap: 4px; font-size: 0.875rem; font-weight: 500; }
.modal-form input, .modal-form select {
  padding: 8px 10px; border: 1px solid var(--color-border); border-radius: var(--radius);
  font-size: 0.875rem; background: var(--color-bg);
}
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
</style>
