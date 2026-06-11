<template>
  <div class="metrics-table-wrap">
    <table class="metrics-table">
      <thead>
        <tr>
          <th>Model</th>
          <th>Tier</th>
          <th v-for="m in displayMetrics" :key="m">{{ METRIC_LABELS[m] }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td class="col-name">{{ row.name }}</td>
          <td><span class="tier-badge" :class="row.tier">{{ TIER_LABELS[row.tier] }}</span></td>
          <td
            v-for="m in displayMetrics"
            :key="m"
            :data-metric="m"
            :class="cellClass(m, row.metrics[m])"
            :style="cellStyle(m, row.metrics[m])"
          >
            {{ (row.metrics[m] * 100).toFixed(1) }}%
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rows:    { type: Array, required: true },
  metrics: { type: Array, default: null }   // optional subset; null = show all
})

const ALL_METRICS = [
  'precision', 'recall', 'f1',
  'eot_days_accuracy', 'ref_no_accuracy', 'date_accuracy', 'doc_classification_accuracy'
]
const METRIC_LABELS = {
  precision: 'Precision', recall: 'Recall', f1: 'F1',
  eot_days_accuracy: 'EOT Days', ref_no_accuracy: 'Ref#',
  date_accuracy: 'Date', doc_classification_accuracy: 'Doc Class'
}
const TIER_LABELS = {
  'base': 'Base', 'fine-tuned': 'Fine-tuned', 'rag': 'RAG', 'graphrag': 'GraphRAG'
}

const displayMetrics = computed(() => props.metrics ?? ALL_METRICS)

const colStats = computed(() => {
  const stats = {}
  for (const m of displayMetrics.value) {
    const vals = props.rows.map(r => r.metrics[m]).filter(v => v != null && !isNaN(v))
    stats[m] = { min: Math.min(...vals), max: Math.max(...vals) }
  }
  return stats
})

function cellClass(metric, value) {
  const { min, max } = colStats.value[metric]
  return {
    best:  value === max,
    worst: value === min && min !== max
  }
}

function cellStyle(metric, value) {
  const { min, max } = colStats.value[metric]
  if (max === min) return {}
  const normalized = (value - min) / (max - min)
  const hue = Math.round(normalized * 120)
  return { backgroundColor: `hsl(${hue}, 60%, 92%)` }
}
</script>

<style scoped>
.metrics-table-wrap { overflow-x: auto; }
.metrics-table {
  width: 100%; border-collapse: collapse; font-size: 0.875rem;
  background: var(--color-surface); border-radius: var(--radius);
  box-shadow: var(--shadow); overflow: hidden;
}
.metrics-table th {
  background: #f3f4f6; padding: 10px 12px; text-align: left;
  font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.05em; color: var(--color-muted);
  border-bottom: 1px solid var(--color-border);
}
.metrics-table td { padding: 10px 12px; border-bottom: 1px solid var(--color-border); }
.metrics-table tr:last-child td { border-bottom: none; }
.col-name { font-weight: 600; white-space: nowrap; }
td.best  { font-weight: 700; }
td.worst { opacity: 0.8; }
</style>
