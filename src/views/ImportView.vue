<template>
  <div class="import-view">
    <div class="import-view__header">
      <h2>Import Evaluation Run</h2>
    </div>

    <!-- Download template -->
    <div class="card template-section">
      <h3>Template</h3>
      <p class="hint">Download a blank template, fill in your evaluation scores, then upload below.</p>
      <div class="template-actions">
        <button class="btn btn-ghost" @click="downloadJsonTemplate">Download JSON template</button>
        <button class="btn btn-ghost" @click="downloadCsvTemplate">Download CSV template</button>
      </div>
    </div>

    <!-- Upload -->
    <div class="card upload-section">
      <h3>Upload Run File</h3>
      <input type="file" accept=".json,.csv" @change="handleFile" ref="fileInput" />
    </div>

    <!-- Parse errors -->
    <div v-if="parseErrors.length > 0" class="error-banner" style="flex-direction:column; gap:4px;">
      <strong>File has errors — fix and re-upload:</strong>
      <ul style="margin-left:16px;">
        <li v-for="err in parseErrors" :key="err">{{ err }}</li>
      </ul>
    </div>

    <!-- Preview + assign model -->
    <div v-if="parsedRun" class="card preview-section">
      <h3>Preview</h3>
      <table class="preview-table">
        <thead>
          <tr>
            <th>run_id</th>
            <th>date</th>
            <th v-for="m in METRIC_KEYS" :key="m">{{ m }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ parsedRun.run_id }}</td>
            <td>{{ parsedRun.date }}</td>
            <td v-for="m in METRIC_KEYS" :key="m">{{ parsedRun.metrics[m] }}</td>
          </tr>
        </tbody>
      </table>

      <div class="assign-model">
        <label>
          Assign to model *
          <select v-model="selectedModelId" required>
            <option value="" disabled>Select a model…</option>
            <option v-for="m in store.models" :key="m.id" :value="m.id">
              {{ m.name }} ({{ m.tier }})
            </option>
          </select>
        </label>
        <button
          class="btn btn-primary"
          :disabled="!selectedModelId"
          @click="confirmImport"
        >Confirm Import</button>
      </div>
    </div>

    <!-- Success message -->
    <div v-if="successMsg" class="success-banner">
      {{ successMsg }}
    </div>

    <!-- Export -->
    <div class="card export-section">
      <h3>Export</h3>
      <p class="hint">Download the full current dataset (including any imported runs) as baselines.json.</p>
      <button class="btn btn-ghost" @click="exportBaselines">Export baselines.json</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useBenchmarksStore } from '../stores/benchmarks.js'
import { parseImportFile } from '../composables/useImportRun.js'

const store = useBenchmarksStore()

const METRIC_KEYS = [
  'precision', 'recall', 'f1',
  'eot_days_accuracy', 'ref_no_accuracy', 'date_accuracy', 'doc_classification_accuracy'
]

const fileInput       = ref(null)
const parsedRun       = ref(null)
const parseErrors     = ref([])
const selectedModelId = ref('')
const successMsg      = ref('')

async function handleFile(e) {
  const file = e.target.files[0]
  if (!file) return
  parsedRun.value = null; parseErrors.value = []; successMsg.value = ''
  const result = await parseImportFile(file)
  if (result.valid) {
    parsedRun.value = result.data
  } else {
    parseErrors.value = result.errors
  }
}

function confirmImport() {
  if (!parsedRun.value || !selectedModelId.value) return
  store.addRun(selectedModelId.value, parsedRun.value)
  const model = store.models.find(m => m.id === selectedModelId.value)
  successMsg.value = `Run "${parsedRun.value.run_id}" imported into "${model.name}".`
  parsedRun.value = null
  selectedModelId.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

function exportBaselines() {
  const json = JSON.stringify({ models: store.models }, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'baselines.json'
  a.click(); URL.revokeObjectURL(url)
}

const JSON_TEMPLATE = JSON.stringify({
  run_id: 'run-XXX',
  date: '2026-06-07',
  metrics: {
    precision: 0.00, recall: 0.00, f1: 0.00,
    eot_days_accuracy: 0.00, ref_no_accuracy: 0.00,
    date_accuracy: 0.00, doc_classification_accuracy: 0.00
  }
}, null, 2)

const CSV_TEMPLATE =
  'run_id,date,precision,recall,f1,eot_days_accuracy,ref_no_accuracy,date_accuracy,doc_classification_accuracy\n' +
  'run-XXX,2026-06-07,0.00,0.00,0.00,0.00,0.00,0.00,0.00'

function downloadJsonTemplate() {
  const blob = new Blob([JSON_TEMPLATE], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'run-template.json'
  a.click(); URL.revokeObjectURL(url)
}

function downloadCsvTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'run-template.csv'
  a.click(); URL.revokeObjectURL(url)
}
</script>

<style scoped>
.import-view { display: flex; flex-direction: column; gap: 20px; max-width: 800px; }
.import-view__header h2 { font-size: 1.4rem; font-weight: 700; }
.hint { font-size: 0.875rem; color: var(--color-muted); margin-bottom: 10px; }
.template-actions { display: flex; gap: 8px; flex-wrap: wrap; }
h3 { font-size: 1rem; font-weight: 600; margin-bottom: 8px; }

.preview-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; overflow-x: auto; display: block; }
.preview-table th, .preview-table td { padding: 6px 10px; border: 1px solid var(--color-border); }
.preview-table th { background: #f3f4f6; font-weight: 600; text-transform: uppercase; font-size: 0.7rem; }

.assign-model { display: flex; align-items: flex-end; gap: 12px; margin-top: 16px; flex-wrap: wrap; }
.assign-model label { display: flex; flex-direction: column; gap: 4px; font-size: 0.875rem; font-weight: 500; }
.assign-model select { padding: 8px 10px; border: 1px solid var(--color-border); border-radius: var(--radius); font-size: 0.875rem; background: var(--color-bg); min-width: 240px; }
.assign-model .btn:disabled { opacity: .45; cursor: not-allowed; }

.success-banner { background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; border-radius: var(--radius); padding: 12px 16px; }
</style>
