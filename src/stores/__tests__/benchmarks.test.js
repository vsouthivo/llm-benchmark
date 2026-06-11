import { setActivePinia, createPinia } from 'pinia'
import { useBenchmarksStore } from '../benchmarks.js'

const SAMPLE_MODEL = {
  id: 'llama3-base',
  name: 'Llama 3 8B Base',
  tier: 'base',
  tags: ['ollama'],
  runs: []
}

const SAMPLE_RUN = {
  run_id: 'run-001',
  date: '2026-06-01',
  metrics: {
    precision: 0.71, recall: 0.68, f1: 0.69,
    eot_days_accuracy: 0.55, ref_no_accuracy: 0.80,
    date_accuracy: 0.72, doc_classification_accuracy: 0.65
  }
}

beforeEach(() => { setActivePinia(createPinia()) })

test('addModel pushes to models array', () => {
  const store = useBenchmarksStore()
  store.addModel({ ...SAMPLE_MODEL })
  expect(store.models).toHaveLength(1)
  expect(store.models[0].id).toBe('llama3-base')
})

test('deleteModel removes model by id', () => {
  const store = useBenchmarksStore()
  store.addModel({ ...SAMPLE_MODEL })
  store.deleteModel('llama3-base')
  expect(store.models).toHaveLength(0)
})

test('addRun pushes run into correct model', () => {
  const store = useBenchmarksStore()
  store.addModel({ ...SAMPLE_MODEL })
  store.addRun('llama3-base', { ...SAMPLE_RUN })
  expect(store.models[0].runs).toHaveLength(1)
  expect(store.models[0].runs[0].run_id).toBe('run-001')
})

test('latestRunByModel returns most recent run by date', () => {
  const store = useBenchmarksStore()
  store.addModel({
    ...SAMPLE_MODEL,
    runs: [
      { ...SAMPLE_RUN, run_id: 'r1', date: '2026-01-01' },
      { ...SAMPLE_RUN, run_id: 'r2', date: '2026-03-01' },
      { ...SAMPLE_RUN, run_id: 'r3', date: '2026-02-01' }
    ]
  })
  expect(store.latestRunByModel('llama3-base').run_id).toBe('r2')
})

test('latestRunByModel returns null for model with no runs', () => {
  const store = useBenchmarksStore()
  store.addModel({ ...SAMPLE_MODEL, runs: [] })
  expect(store.latestRunByModel('llama3-base')).toBeNull()
})
