# DVST — Data Visualization, Sales & Trends

**FreshBite Foods** — Sales analysis and 2025 revenue prediction with a modern web dashboard.

- **Backend:** Python pipeline (load → analyze → train → predict → export).
- **Frontend:** Next.js dashboard with Recharts, Framer Motion, and a Tableau-ready Excel export.

---

## Project structure

```
Dvst_project/
├── dataset/                    # Input data
│   └── Dvst_dataset_FreshBite_Sales_Data_1.xlsx
├── src/                        # Python pipeline (run in order)
│   ├── 01_load_and_clean.py   # Load & clean Excel → CSV
│   ├── 02_analysis.py         # EDA and charts
│   ├── 03_predict.py          # Train model, predict 2025
│   ├── 04_export_for_tableau.py  # Historical + predicted → Excel
│   └── export_json.py         # Export JSON for frontend
├── frontend/                   # Next.js dashboard
│   ├── public/
│   │   └── dvst_data.json     # Dashboard data (from export_json.py)
│   └── src/
├── requirements.txt
└── README.md
```

Generated files (CSV, Excel, report, encoders) are written to `output/` when you run the pipeline; that folder is gitignored.

---

## Prerequisites

- **Python 3.9+** (for the pipeline)
- **Node.js 18+** (for the frontend)

---

## Quick start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Dvst_project
pip install -r requirements.txt
cd frontend && npm install && cd ..
```

### 2. Run the Python pipeline (creates `output/` and `frontend/public/dvst_data.json`)

```bash
python src/01_load_and_clean.py
python src/02_analysis.py
python src/03_predict.py
python src/04_export_for_tableau.py
python src/export_json.py
```

### 3. Run the dashboard

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Explore Dashboard** to open the analytics view.

---

## What you get

- **Pipeline:** Cleaned data, EDA, LightGBM model, 2025 predictions, Tableau-ready `DVST_Final_Output.xlsx`.
- **Dashboard:** Revenue trends, product/category/region breakdowns, heatmap, and AI forecast summary.

---

## Tech stack

| Part      | Stack |
|----------|--------|
| Pipeline | Python, pandas, scikit-learn, LightGBM, matplotlib |
| Frontend | Next.js 16, TypeScript, Tailwind CSS, Recharts, Framer Motion |

For frontend details and component docs, see [frontend/README.md](frontend/README.md).
