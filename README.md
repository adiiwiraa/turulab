# TuruLab

TuruLab is a web-based sleep quality decision support application built around the Pittsburgh Sleep Quality Index (PSQI) and a Random Forest classifier trained for an undergraduate thesis at Universitas Pembangunan Nasional Veteran Jakarta:

> [*Penerapan Algoritma Random Forest pada Sistem Pendukung Keputusan untuk Peningkatan Kualitas Tidur Berbasis Web (Studi Kasus: Mahasiswa FIK UPNVJ)*](http://repository.upnvj.ac.id/41573/)

The application serves two audiences inside one interface:
- Students get plain-language sleep scores, priority factors, and citation-backed recommendations by default.
- Technical reviewers, lecturers, and data/AI engineers can toggle **Advanced** mode or open `/model` to inspect Random Forest probabilities, exact Saabas tree-path contributions, formula audit tables, cohort heatmaps, and evaluation matrices.

## Verified Thesis Metrics

All evaluation metrics come from `notebook/PSQI_Random_Forest.ipynb` (`n=101` FIK UPNVJ students: `71` Poor / `Buruk`, `30` Good / `Baik`) and are stored without personal identifiers in `backend/app/data/model_card.json`.

| Metric | Value | Context |
| :--- | :--- | :--- |
| Respondents (`n`) | `101` | Single-faculty survey (`FIK UPNVJ`) |
| Selected split & stage | `70:30` tuned | `GridSearchCV` 5-fold stratified CV |
| Test accuracy | `96.77%` (`0.9677`) | `31`-sample stratified holdout |
| Train accuracy | `91.43%` (`0.9143`) | `70`-sample training set (gap `-0.0534`) |
| Best hyperparameters | `max_depth=3`, `min_samples_leaf=5`, `min_samples_split=10`, `n_estimators=100` | Selected from 54-combination grid |
| Evidence citations | `21` | `3` peer-reviewed references per PSQI component (`C1`-`C7`) |

See [docs/METHODOLOGY.md](docs/METHODOLOGY.md) for the full 6-scenario comparison, PSQI scoring alignment, and dataset limitations.

## Routes and Modes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Overview page with an interactive Standard vs Advanced result preview |
| `/demo` | Public | Interactive PSQI simulator with sample student profiles (not persisted) |
| `/model` | Public | Model Card with interactive confusion matrix, feature importances, and correlation heatmap |
| `/login`, `/register` | Public | Student and administrator authentication |
| `/dashboard`, `/assessment`, `/results`, `/profile` | Student | Personal PSQI history, longitudinal trend chart, 4-step wizard, and profile editor |
| `/admin/dashboard`, `/admin/assessments`, `/admin/users` | Admin | Cohort analytics with academic/calendar filters, sanitized CSV export, and user management |

Every view supports Light/Dark themes and Indonesian/English (`id`/`en`) switching.

## Tech Stack

| Layer | Technology | Directory |
| :--- | :--- | :--- |
| Frontend | React 19, Vite 7, TypeScript (strict), Tailwind CSS v4, `@base-ui/react`, Apache ECharts, TanStack Query & Table, React Hook Form, Zod, `react-i18next`, Bun | `frontend/` |
| Backend | Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0, JWT/bcrypt, `scikit-learn==1.6.1`, `joblib==1.5.2`, `pytest`, `uv` | `backend/` |
| Database | SQLite for zero-config local development; PostgreSQL 15+ / Supabase migration script included | `database/` |
| Task runner | `just` (`justfile`) with a cross-platform Python dev supervisor (`scripts/dev.py`) | repo root |

## Repository Layout

```text
turulab/
├── justfile                        # Unified task runner recipes
├── scripts/
│   └── dev.py                      # Runs FastAPI and Vite together with clean shutdown
├── frontend/                       # React + Vite + TypeScript SPA (single package.json)
│   ├── .env.example
│   ├── package.json
│   ├── bun.lock
│   ├── vite.config.ts
│   └── src/
├── backend/                        # FastAPI service, scoring engine, ML inference, tests
│   ├── .env.example
│   ├── pyproject.toml
│   ├── uv.lock
│   ├── artifacts/
│   │   └── psqi_random_forest.pkl
│   ├── app/
│   │   ├── core/                   # Settings, SQLAlchemy engine, JWT/bcrypt security
│   │   ├── data/model_card.json    # Verified, PII-free aggregate thesis metrics
│   │   ├── models/                 # ORM entities (profiles, predictions)
│   │   ├── routers/                # /api/v1/auth, /assessments, /admin
│   │   ├── schemas/                # Pydantic request/response contracts
│   │   └── services/               # PSQI scorer, Saabas ML service, analytics, model card
│   ├── scripts/
│   │   ├── export_model_card.py    # Reproduces model_card.json from notebook CSV + .pkl
│   │   └── seed_local.py           # Opt-in local dev accounts and sample records
│   └── tests/                      # Unit and API integration tests (pytest)
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── queries/                    # Analytical SQL queries
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN.md
│   └── METHODOLOGY.md
├── notebook/                       # Thesis analysis notebook (raw CSVs are gitignored)
└── README.md
```

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) for frontend dependency management and Vite.
- [uv](https://docs.astral.sh/uv/) for Python 3.13 environment management.
- [just](https://github.com/casey/just) (optional, recommended).

### Using `just`

```bash
just setup   # Install frontend packages (bun) and backend venv (uv, Python 3.13)
just seed    # Optional: create local dev accounts and 3 sample assessments
just dev     # Start FastAPI (127.0.0.1:8000) and Vite (localhost:5173) together
```

Other useful recipes:

```bash
just setup-notebook     # Install optional notebook deps (matplotlib, seaborn, ipykernel, jinja2)
just check              # Run backend pytest, frontend lint, and frontend production build
just test               # Run pytest in backend/
just lint               # Run ESLint in frontend/
just build              # Type-check and build frontend/dist
just export-model-card  # Rebuild backend/app/data/model_card.json from notebook data
```

### Without `just`

```bash
bun install --cwd frontend
uv sync --directory backend --python 3.13
uv run --directory backend --no-sync python scripts/seed_local.py
python scripts/dev.py
```

The Vite dev server proxies `/api` requests to `http://127.0.0.1:8000`, so `frontend/.env.example` keeps `VITE_API_BASE_URL` empty by default.

### Local Development Accounts

Running `just seed` creates two opt-in login accounts plus synthetic cohort records inside `backend/turulab.db` (`12` sample students and `28` assessments total, never seeded automatically on startup). Pass `--reset` to `seed_local.py` to rebuild only the sample student data.

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@turulab.dev` | `Admin1234!` |
| Student (`5` longitudinal assessments) | `demo@turulab.dev` | `Student1234!` |

### Reproducing the Thesis Notebook

1. Place `Hasil_Kuesioner_PSQI.csv` inside `notebook/` (excluded from Git via `.gitignore` to protect respondent privacy).
2. Install the optional notebook dependency group into `backend/.venv`:

```bash
just setup-notebook
```

Without `just`:

```bash
uv sync --directory backend --python 3.13 --group notebook
```

3. Open `notebook/PSQI_Random_Forest.ipynb` in VS Code or Jupyter, select the `backend/.venv` Python kernel, and run all cells. Generated plots, the preprocessed CSV, and `outputs/psqi_random_forest.pkl` stay gitignored under `notebook/outputs/`.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): system diagram, REST API endpoints, database migration guide, and environment variables.
- [docs/METHODOLOGY.md](docs/METHODOLOGY.md): PSQI scoring formulas, dataset notes, 6-scenario evaluation table, Saabas explainability, and limitations.
- [docs/DESIGN.md](docs/DESIGN.md): visual tokens, typography, progressive disclosure rules, and bilingual copy guidelines.
