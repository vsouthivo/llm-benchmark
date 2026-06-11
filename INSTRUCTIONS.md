# LLM Benchmark — Instructions

LLM Benchmark is a Vue 3 web application for evaluating and comparing LLM models on construction document extraction tasks. It tracks evaluation metrics (Precision, Recall, F1, EOT Days Accuracy, etc.) across four model tiers: Base, Fine-tuned, RAG, and GraphRAG.

---

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 18+ | `node --version` |
| npm | 9+ | comes with Node.js |

No backend or API key is required. This is a fully client-side application.

---

## Step 1 — Install dependencies

```bash
# Navigate to the project folder
cd llm-benchmark

# Install all npm packages
npm install
```

---

## Step 2 — Start the development server

```bash
npm run dev
```

Expected output:

```
  VITE v8.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser. The app loads with pre-built baseline data from `public/data/baselines.json`.

---

## Step 3 — Understand the navigation

The top navigation bar has three pages:

| Page | Route | Purpose |
|---|---|---|
| **Compare** | `/compare` | Side-by-side metric comparison with charts |
| **Models** | `/models` | Model registry — add, edit, delete models |
| **Import Run** | `/import` | Upload a new evaluation run (JSON or CSV) |

The app opens on **Compare** by default.

---

## Step 4 — View baseline data (Compare page)

Pre-loaded baseline models are available immediately:

| Model | Tier | Example F1 |
|---|---|---|
| Llama 3 8B Base | base | 0.60 |
| Llama 3 8B Fine-tuned | fine-tuned | 0.73 |
| Llama 3 8B + RAG | rag | 0.80 |
| Llama 3 8B + GraphRAG | graphrag | 0.87 |

**To compare models:**

1. Go to the **Compare** page.
2. Use the **Tier** filter buttons (`All`, `Base`, `Fine-tuned`, `RAG`, `GraphRAG`) to narrow the list.
3. Tick the checkboxes next to the models you want to compare (select at least 2 for charts).
4. The **Metrics Table** updates instantly with side-by-side values.
5. The **Radar Chart** shows each model's overall metric profile.
6. The **Bar Chart** shows per-metric values for selected models.
7. Uncheck individual **Metrics** checkboxes to hide metrics you don't need.

---

## Step 5 — Understand the metrics

| Metric key | Label | What it measures |
|---|---|---|
| `precision` | Precision | Of all extracted fields, how many are correct |
| `recall` | Recall | Of all ground-truth fields, how many were found |
| `f1` | F1 | Harmonic mean of precision and recall |
| `eot_days_accuracy` | EOT Days | Accuracy of extracted extension-of-time day counts |
| `ref_no_accuracy` | Ref# | Accuracy of document reference number extraction |
| `date_accuracy` | Date | Accuracy of date field extraction |
| `doc_classification_accuracy` | Doc Class | Accuracy of document type classification |

All values are in the range **0.00 to 1.00** (e.g., 0.87 = 87% accuracy).

---

## Step 6 — Add a new model (Models page)

1. Navigate to the **Models** page.
2. Click **+ Add Model**.
3. Fill in the form:
   - **Name** (required): e.g., `Llama 3 70B Fine-tuned`
   - **Tier** (required): choose `base`, `fine-tuned`, `rag`, or `graphrag`
   - **Tags** (optional): comma-separated labels, e.g., `ollama, llama3, lora`
4. Click **Add**.
5. The new model card appears in the grid. It has no runs yet — import one in Step 8.

---

## Step 7 — Edit or delete a model (Models page)

Each model card has two action buttons:

- **Edit** (pencil icon): opens the same form pre-filled — change name, tier, or tags, then click **Save**.
- **Delete** (trash icon): removes the model and all its evaluation runs. A confirmation dialog appears first.

---

## Step 8 — Import an evaluation run (Import Run page)

An "evaluation run" is a set of metric scores from one test session, linked to a specific model.

### Step 8a — Download a blank template

1. Navigate to the **Import Run** page.
2. Click **Download JSON template** or **Download CSV template**.
3. A file named `run-template.json` or `run-template.csv` is saved to your Downloads folder.

**JSON template structure:**

```json
{
  "run_id": "run-XXX",
  "date": "2026-06-07",
  "metrics": {
    "precision": 0.00,
    "recall": 0.00,
    "f1": 0.00,
    "eot_days_accuracy": 0.00,
    "ref_no_accuracy": 0.00,
    "date_accuracy": 0.00,
    "doc_classification_accuracy": 0.00
  }
}
```

**CSV template structure:**

```csv
run_id,date,precision,recall,f1,eot_days_accuracy,ref_no_accuracy,date_accuracy,doc_classification_accuracy
run-XXX,2026-06-07,0.00,0.00,0.00,0.00,0.00,0.00,0.00
```

### Step 8b — Fill in your results

Open the template and replace the `0.00` placeholders with your actual evaluation scores. For example:

```json
{
  "run_id": "run-graphrag-v2",
  "date": "2026-06-08",
  "metrics": {
    "precision": 0.91,
    "recall": 0.88,
    "f1": 0.89,
    "eot_days_accuracy": 0.86,
    "ref_no_accuracy": 0.94,
    "date_accuracy": 0.93,
    "doc_classification_accuracy": 0.90
  }
}
```

Rules:
- `run_id` must be unique (no duplicate IDs per model).
- `date` must follow `YYYY-MM-DD` format.
- All metric values must be between `0.00` and `1.00`.
- All seven metric keys must be present.

### Step 8c — Upload the file

1. On the **Import Run** page, click the file input under **Upload Run File**.
2. Select your filled-in `.json` or `.csv` file.
3. A **Preview** table appears showing your data. If there are validation errors, a red error banner lists them — fix the file and re-upload.
4. Under the preview, select the model to assign this run to from the **Assign to model** dropdown.
5. Click **Confirm Import**.
6. A green success banner confirms: `Run "run-graphrag-v2" imported into "Llama 3 8B + GraphRAG".`

---

## Step 9 — Compare after importing

1. Go to the **Compare** page.
2. Select the model you just imported a run for.
3. The table and charts now show its latest run metrics.

The app always uses the **most recent run** (by date) for each model in the comparison view.

---

## Step 10 — Export the full dataset

To save the complete model + runs dataset (e.g., for backup or sharing):

1. Navigate to the **Import Run** page.
2. Scroll down to the **Export** section.
3. Click **Export baselines.json**.
4. The file `baselines.json` is downloaded — it contains all models and all runs in the same format as `public/data/baselines.json`.

To use this file in a future session, replace `public/data/baselines.json` with it:

```bash
cp ~/Downloads/baselines.json llm-benchmark/public/data/baselines.json
```

The app loads this file at startup via `fetch('/data/baselines.json')`.

---

## Step 11 — Run tests

```bash
npm run test
```

Vitest runs three test suites:

| Test file | What it covers |
|---|---|
| `src/stores/__tests__/benchmarks.test.js` | Store actions: loadBaselines, addModel, addRun, deleteModel |
| `src/components/__tests__/MetricsTable.test.js` | MetricsTable renders correct rows and columns |
| `src/composables/__tests__/useImportRun.test.js` | JSON/CSV parsing and validation logic |

---

## Step 12 — Build for production

```bash
npm run build
# Output: dist/

# Preview the production build
npm run preview
```

---

## Application Architecture

```
llm-benchmark/
├── public/
│   └── data/
│       └── baselines.json          ← Seed data (loaded at startup)
├── src/
│   ├── views/
│   │   ├── CompareView.vue         ← Tier filter, metrics table, radar + bar charts
│   │   ├── ModelsView.vue          ← Model registry (add/edit/delete)
│   │   └── ImportView.vue          ← File upload, preview, confirm, export
│   ├── components/
│   │   ├── MetricsTable.vue        ← Side-by-side metrics table
│   │   ├── RadarChart.vue          ← Chart.js radar chart
│   │   ├── BarChart.vue            ← Chart.js bar chart
│   │   ├── ModelCard.vue           ← Card with edit/delete buttons
│   │   └── chartColors.js          ← Shared colour palette for charts
│   ├── composables/
│   │   └── useImportRun.js         ← Parse + validate JSON/CSV upload
│   ├── stores/
│   │   └── benchmarks.js           ← Pinia store (models, runs, load/add/delete)
│   └── router/index.js             ← Routes: /compare, /models, /import
```

---

## Data Schema Reference

### Model object

```json
{
  "id": "llama3-graphrag",
  "name": "Llama 3 8B + GraphRAG",
  "tier": "graphrag",
  "tags": ["ollama", "llama3", "knowledge-graph"],
  "runs": [ /* array of Run objects */ ]
}
```

### Run object

```json
{
  "run_id": "run-004",
  "date": "2026-06-01",
  "metrics": {
    "precision": 0.89,
    "recall": 0.86,
    "f1": 0.87,
    "eot_days_accuracy": 0.84,
    "ref_no_accuracy": 0.92,
    "date_accuracy": 0.91,
    "doc_classification_accuracy": 0.88
  }
}
```

### Model tiers

| Tier value | Meaning |
|---|---|
| `base` | Unmodified pre-trained model |
| `fine-tuned` | Model fine-tuned on construction documents |
| `rag` | Base or fine-tuned model with vector-retrieval augmentation |
| `graphrag` | Base or fine-tuned model with knowledge-graph-based retrieval |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Baseline models not loading | Check browser console; `public/data/baselines.json` must be valid JSON |
| Upload shows validation errors | Check that all 7 metric keys are present and values are 0–1 |
| Model not showing in "Assign to model" | Add the model first on the **Models** page |
| Charts don't appear | Select at least **2** models on the Compare page |
| Data lost on page refresh | Data is in-memory only; export `baselines.json` to persist (Step 10) |
| Port 5173 already in use | Run `npm run dev -- --port 5174` |
