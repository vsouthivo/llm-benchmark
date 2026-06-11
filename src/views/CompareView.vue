<template>
  <div class="compare-view">
    <div class="compare-view__header">
      <h2>Compare Models</h2>
    </div>

    <div v-if="store.loadError" class="error-banner">
      Failed to load baselines: {{ store.loadError }}
      <button class="btn btn-ghost" @click="store.loadBaselines()">Retry</button>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar card">
      <div class="filter-bar__section">
        <span class="filter-label">Tier</span>
        <div class="tier-filters">
          <button
            v-for="t in TIERS"
            :key="t.value"
            class="btn"
            :class="activeTier === t.value ? 'btn-primary' : 'btn-ghost'"
            @click="setTier(t.value)"
          >{{ t.label }}</button>
        </div>
      </div>
      <div class="filter-bar__section">
        <span class="filter-label">Models</span>
        <div class="model-checkboxes">
          <label
            v-for="model in filteredModels"
            :key="model.id"
            class="checkbox-label"
          >
            <input
              type="checkbox"
              :checked="selectedIds.has(model.id)"
              @change="toggleModel(model.id)"
            />
            {{ model.name }}
          </label>
        </div>
      </div>
      <div class="filter-bar__section">
        <span class="filter-label">Metrics</span>
        <div class="model-checkboxes">
          <label
            v-for="m in ALL_METRICS"
            :key="m"
            class="checkbox-label"
          >
            <input
              type="checkbox"
              :checked="activeMetrics.includes(m)"
              @change="toggleMetric(m)"
            />
            {{ METRIC_LABELS[m] }}
          </label>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div v-if="tableRows.length > 0">
      <MetricsTable :rows="tableRows" :metrics="activeMetrics" />
    </div>
    <div v-else class="placeholder-msg">
      Select at least one model above to see the metrics table.
    </div>

    <!-- Charts -->
    <div class="charts-row">
      <div class="chart-panel card">
        <h3>Radar — Overall Profile</h3>
        <div v-if="tableRows.length >= 2">
          <RadarChart :rows="tableRows" :metrics="activeMetrics" />
        </div>
        <div v-else class="placeholder-msg">Select at least 2 models to compare.</div>
      </div>
      <div class="chart-panel card">
        <h3>Bar — Per Metric</h3>
        <div v-if="tableRows.length >= 2">
          <BarChart :rows="tableRows" :metrics="activeMetrics" />
        </div>
        <div v-else class="placeholder-msg">Select at least 2 models to compare.</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBenchmarksStore } from '../stores/benchmarks.js'
import MetricsTable from '../components/MetricsTable.vue'
import RadarChart   from '../components/RadarChart.vue'
import BarChart     from '../components/BarChart.vue'

const store = useBenchmarksStore()

const TIERS = [
  { value: 'all',        label: 'All' },
  { value: 'base',       label: 'Base' },
  { value: 'fine-tuned', label: 'Fine-tuned' },
  { value: 'rag',        label: 'RAG' },
  { value: 'graphrag',   label: 'GraphRAG' },
]

const ALL_METRICS = [
  'precision', 'recall', 'f1',
  'eot_days_accuracy', 'ref_no_accuracy', 'date_accuracy', 'doc_classification_accuracy'
]
const METRIC_LABELS = {
  precision: 'Precision', recall: 'Recall', f1: 'F1',
  eot_days_accuracy: 'EOT Days', ref_no_accuracy: 'Ref#',
  date_accuracy: 'Date', doc_classification_accuracy: 'Doc Class'
}

const activeTier    = ref('all')
const selectedIds   = ref(new Set())
const activeMetrics = ref([...ALL_METRICS])

const filteredModels = computed(() =>
  activeTier.value === 'all'
    ? store.models
    : store.modelsByTier(activeTier.value)
)

function setTier(tier) {
  activeTier.value = tier
  selectedIds.value = new Set()
}

function toggleModel(id) {
  const next = new Set(selectedIds.value)
  next.has(id) ? next.delete(id) : next.add(id)
  selectedIds.value = next
}

function toggleMetric(m) {
  const idx = activeMetrics.value.indexOf(m)
  if (idx === -1) activeMetrics.value.push(m)
  else if (activeMetrics.value.length > 1) activeMetrics.value.splice(idx, 1)
}

const tableRows = computed(() =>
  store.models
    .filter(m => selectedIds.value.has(m.id))
    .map(m => {
      const run = store.latestRunByModel(m.id)
      return run ? { id: m.id, name: m.name, tier: m.tier, tags: m.tags, metrics: run.metrics } : null
    })
    .filter(Boolean)
)
</script>

<style scoped>
.compare-view { display: flex; flex-direction: column; gap: 20px; }
.compare-view__header h2 { font-size: 1.4rem; font-weight: 700; }

.filter-bar { display: flex; flex-wrap: wrap; gap: 20px; }
.filter-bar__section { display: flex; flex-direction: column; gap: 8px; }
.filter-label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-muted); }
.tier-filters { display: flex; gap: 8px; flex-wrap: wrap; }
.model-checkboxes { display: flex; flex-wrap: wrap; gap: 10px 20px; }
.checkbox-label { display: flex; align-items: center; gap: 6px; font-size: 0.875rem; cursor: pointer; }

.charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.chart-panel { display: flex; flex-direction: column; gap: 12px; }
.chart-panel h3 { font-size: 0.9rem; font-weight: 600; color: var(--color-muted); }

@media (max-width: 768px) {
  .charts-row { grid-template-columns: 1fr; }
}
</style>
