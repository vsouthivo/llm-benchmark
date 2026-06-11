const REQUIRED_METRICS = [
  'precision', 'recall', 'f1',
  'eot_days_accuracy', 'ref_no_accuracy', 'date_accuracy', 'doc_classification_accuracy'
]

export async function parseImportFile(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  const text = await file.text()

  if (ext === 'json') return parseJSON(text)
  if (ext === 'csv')  return parseCSV(text)
  return { valid: false, data: null, errors: [`Unsupported file type: .${ext}. Use .json or .csv`] }
}

function parseJSON(text) {
  let parsed
  try { parsed = JSON.parse(text) }
  catch { return { valid: false, data: null, errors: ['Invalid JSON — could not parse file'] } }
  return validateRun(parsed)
}

function parseCSV(text) {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) {
    return { valid: false, data: null, errors: ['CSV must have a header row and at least one data row'] }
  }
  const headers = lines[0].split(',').map(h => h.trim())
  const values  = lines[1].split(',').map(v => v.trim())
  const row = {}
  headers.forEach((h, i) => { row[h] = values[i] ?? '' })

  const run = {
    run_id: row.run_id || undefined,
    date:   row.date   || undefined,
    metrics: {}
  }
  for (const key of REQUIRED_METRICS) {
    if (row[key] !== undefined) run.metrics[key] = parseFloat(row[key])
  }
  return validateRun(run)
}

function validateRun(run) {
  const errors = []
  if (!run.run_id) errors.push('missing field: run_id')
  if (!run.date)   errors.push('missing field: date')

  for (const key of REQUIRED_METRICS) {
    const val = run.metrics?.[key]
    if (val === undefined || val === null) {
      errors.push(`missing field: ${key}`)
    } else if (isNaN(val) || val < 0 || val > 1) {
      errors.push(`invalid value for ${key}: must be a number between 0 and 1`)
    }
  }

  if (errors.length > 0) return { valid: false, data: null, errors }
  return { valid: true, data: run, errors: [] }
}
