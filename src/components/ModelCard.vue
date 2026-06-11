<template>
  <div class="model-card card">
    <div class="model-card__header">
      <span class="tier-badge" :class="model.tier">{{ TIER_LABELS[model.tier] }}</span>
      <div class="model-card__actions">
        <button class="btn btn-ghost" @click="$emit('edit', model)">Edit</button>
        <button class="btn btn-danger" @click="$emit('delete', model.id)">Delete</button>
      </div>
    </div>

    <h3 class="model-card__name">{{ model.name }}</h3>

    <div class="model-card__tags">
      <span v-for="tag in model.tags" :key="tag" class="tag">{{ tag }}</span>
    </div>

    <div class="model-card__stats">
      <div class="stat">
        <span class="stat__label">Latest run</span>
        <span class="stat__value">{{ latestRun ? latestRun.date : '—' }}</span>
      </div>
      <div class="stat">
        <span class="stat__label">F1</span>
        <span class="stat__value stat__value--f1">
          {{ latestRun ? (latestRun.metrics.f1 * 100).toFixed(1) + '%' : '—' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useBenchmarksStore } from '../stores/benchmarks.js'

const props = defineProps({
  model: { type: Object, required: true }
})
defineEmits(['edit', 'delete'])

const store = useBenchmarksStore()
const latestRun = computed(() => store.latestRunByModel(props.model.id))

const TIER_LABELS = {
  'base': 'Base',
  'fine-tuned': 'Fine-tuned',
  'rag': 'RAG',
  'graphrag': 'GraphRAG'
}
</script>

<style scoped>
.model-card { display: flex; flex-direction: column; gap: 10px; }
.model-card__header { display: flex; justify-content: space-between; align-items: center; }
.model-card__actions { display: flex; gap: 8px; }
.model-card__name { font-size: 1rem; font-weight: 600; }
.model-card__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.tag { background: #f3f4f6; color: #374151; font-size: 0.72rem; padding: 2px 8px; border-radius: 9999px; }
.model-card__stats { display: flex; gap: 24px; padding-top: 4px; border-top: 1px solid var(--color-border); margin-top: 4px; }
.stat { display: flex; flex-direction: column; gap: 2px; }
.stat__label { font-size: 0.72rem; color: var(--color-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.stat__value { font-size: 0.95rem; font-weight: 600; }
.stat__value--f1 { color: #3b82f6; }
</style>
