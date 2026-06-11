<template>
  <div class="chart-wrap">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js'
import { MODEL_COLORS } from './chartColors.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const METRIC_LABELS = {
  precision: 'Precision', recall: 'Recall', f1: 'F1',
  eot_days_accuracy: 'EOT Days', ref_no_accuracy: 'Ref#',
  date_accuracy: 'Date', doc_classification_accuracy: 'Doc Class'
}

const ALL_METRIC_KEYS = ['precision','recall','f1','eot_days_accuracy','ref_no_accuracy','date_accuracy','doc_classification_accuracy']

const props = defineProps({
  rows:    { type: Array, required: true },
  metrics: { type: Array, default: null }
})

const displayMetrics = computed(() => props.metrics ?? ALL_METRIC_KEYS)

const chartData = computed(() => ({
  labels: displayMetrics.value.map(k => METRIC_LABELS[k]),
  datasets: props.rows.map((row, i) => {
    const color = MODEL_COLORS[i % MODEL_COLORS.length]
    return {
      label: row.name,
      data: displayMetrics.value.map(k => row.metrics[k] ?? 0),
      backgroundColor: color.bg,
      borderColor: color.border,
      borderWidth: 2,
    }
  })
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  scales: {
    y: { min: 0, max: 1, ticks: { stepSize: 0.2 } }
  },
  plugins: { legend: { position: 'bottom' } }
}
</script>

<style scoped>
.chart-wrap { position: relative; width: 100%; }
</style>
