import { parseImportFile } from '../useImportRun.js'

function makeFile(content, name) {
  return new File([content], name, { type: 'text/plain' })
}

const VALID_JSON = JSON.stringify({
  run_id: 'run-001',
  date: '2026-06-01',
  metrics: {
    precision: 0.71, recall: 0.68, f1: 0.69,
    eot_days_accuracy: 0.55, ref_no_accuracy: 0.80,
    date_accuracy: 0.72, doc_classification_accuracy: 0.65
  }
})

const VALID_CSV =
  'run_id,date,precision,recall,f1,eot_days_accuracy,ref_no_accuracy,date_accuracy,doc_classification_accuracy\n' +
  'run-002,2026-06-02,0.80,0.78,0.79,0.65,0.85,0.82,0.70'

test('parses valid JSON file', async () => {
  const result = await parseImportFile(makeFile(VALID_JSON, 'run.json'))
  expect(result.valid).toBe(true)
  expect(result.errors).toHaveLength(0)
  expect(result.data.run_id).toBe('run-001')
  expect(result.data.metrics.precision).toBe(0.71)
})

test('parses valid CSV file', async () => {
  const result = await parseImportFile(makeFile(VALID_CSV, 'run.csv'))
  expect(result.valid).toBe(true)
  expect(result.data.run_id).toBe('run-002')
  expect(result.data.metrics.precision).toBe(0.80)
  expect(result.data.date).toBe('2026-06-02')
})

test('returns error for missing metric field in JSON', async () => {
  const bad = JSON.stringify({ run_id: 'r1', date: '2026-01-01', metrics: { precision: 0.5 } })
  const result = await parseImportFile(makeFile(bad, 'run.json'))
  expect(result.valid).toBe(false)
  expect(result.errors.some(e => e.includes('recall'))).toBe(true)
})

test('returns error for missing run_id', async () => {
  const bad = JSON.stringify({
    date: '2026-01-01',
    metrics: { precision: 0.71, recall: 0.68, f1: 0.69, eot_days_accuracy: 0.55, ref_no_accuracy: 0.80, date_accuracy: 0.72, doc_classification_accuracy: 0.65 }
  })
  const result = await parseImportFile(makeFile(bad, 'run.json'))
  expect(result.valid).toBe(false)
  expect(result.errors.some(e => e.includes('run_id'))).toBe(true)
})

test('returns error for unsupported file type', async () => {
  const result = await parseImportFile(makeFile('data', 'run.txt'))
  expect(result.valid).toBe(false)
  expect(result.errors[0]).toMatch(/unsupported/i)
})
