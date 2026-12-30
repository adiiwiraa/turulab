# Architecture

TuruLab uses a decoupled two-service layout with strict separation between the React TypeScript frontend (`frontend/`), the FastAPI inference and analytics service (`backend/`), and SQL assets (`database/`).

## System Overview

```mermaid
flowchart LR
    Browser["Browser (React 19 SPA)"] -->|"/api/* via Vite proxy or VITE_API_BASE_URL"| API["FastAPI (/api/v1)"]
    API --> Auth["Auth & RBAC (JWT + bcrypt)"]
    API --> PSQI["PSQI Scorer (Buysse et al. 1989)"]
    API --> ML["Random Forest Service (Saabas tree-path)"]
    API --> Analytics["Analytics & CSV Export"]
    ML --> Model["backend/artifacts/*.pkl"]
    API --> ModelCard["backend/app/data/model_card.json"]
    Auth --> DB["SQLite (local) / PostgreSQL (Supabase)"]
    Analytics --> DB
    PSQI --> DB
```

During local development, Vite listens on `http://localhost:5173` and proxies `/api` to FastAPI on `http://127.0.0.1:8000`. OpenAPI interactive docs are served at `http://127.0.0.1:8000/docs`.

## Backend Modules (`backend/app/`)

- `core/config.py`: Pydantic Settings loader reading environment variables and optional `backend/.env`.
- `core/database.py`: SQLAlchemy 2.0 engine and session factory. Enables `PRAGMA foreign_keys=ON` on every SQLite connection so cascade deletes match PostgreSQL.
- `core/security.py`: bcrypt password hashing, HS256 JWT creation/verification (`sub`, `role`, `iat`, `exp`), and `get_current_user` / `require_admin` FastAPI dependencies.
- `models/entities.py`: ORM tables `profiles` (`User`) and `predictions` (`Assessment`). Demographics live on `profiles` so updates stay normalized across repeated assessments.
- `services/psqi.py`: deterministic PSQI component scorer (`C1`-`C7`), global cutoff (`> 5`), tie-aware priority components, and formula audit output.
- `services/ml.py`: loads `backend/artifacts/psqi_random_forest.pkl` once on startup and computes `predict_proba` alongside exact Saabas tree-path contributions.
- `services/analytics.py`: period filtering (`all`, `academic`, `calendar`), cohort distributions, correlation matrix, duration-efficiency scatter points, percentiles, and formula-injection-sanitized RFC-4180 CSV export.
- `services/model_card.py`: reads `backend/app/data/model_card.json` and exposes aggregate cohort component means for result overlays.

## Frontend Modules (`frontend/src/`)

- `pages/`: route views covering public (`LandingPage`, `DemoPage`, `ModelCardPage`), auth (`LoginPage`, `RegisterPage`), student (`StudentDashboardPage`, `AssessmentPage`, `ResultsPage`, `ProfilePage`), and admin (`AdminDashboardPage`, `AdminAssessmentsPage`, `AdminUsersPage`).
- `components/ui/`: accessible primitives built on `@base-ui/react` (`Button`, `Panel`, `Badge`, `Input`, `Select`, `Dialog`, `Switch`, `Tabs`, `Accordion`, `Skeleton`, `DataState`).
- `components/charts/`: Apache ECharts wrappers consuming shared light/dark tokens from `components/charts/chartPalette.ts`.
- `components/assessment/`: 4-step Zod-validated `PSQIWizard` (with `localStorage` draft recovery and live Time in Bed / Efficiency calculation) and `AssessmentResultView`.
- `context/`: `ThemeProvider` + `themeContext.ts` and `AuthProvider` + `authContext.ts` split so Vite Fast Refresh tracks component exports cleanly.
- `i18n/`: bilingual `id` and `en` dictionaries mapping identical clinical PSQI codes (`0`-`3`) across both languages.
- `vite.config.ts`: splits vendor bundles into `echarts`, `react-vendor`, `tanstack-vendor`, and `ui-vendor`.

## REST API Reference (`/api/v1`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Returns service status, database check, model load state, and version |
| `GET` | `/api/v1/model-card` | Public | Returns verified, PII-free thesis evaluation metrics and cohort aggregates |
| `POST` | `/api/v1/auth/register` | Public | Creates a student account (`role` forced to `user`) and returns JWT |
| `POST` | `/api/v1/auth/login` | Public | Verifies credentials and returns JWT plus user profile |
| `GET` | `/api/v1/auth/me` | Bearer | Returns the authenticated user's profile |
| `PATCH` | `/api/v1/auth/profile` | Bearer | Updates student academic metadata (`role` and `email` ignored) |
| `POST` | `/api/v1/assessments/simulate` | Public | Computes PSQI scores, ML probabilities, and Saabas contributions without storing |
| `POST` | `/api/v1/assessments` | Bearer | Validates, scores, predicts, and stores a student assessment |
| `GET` | `/api/v1/assessments/me` | Bearer | Returns summary KPIs and assessment history for the current user |
| `GET` | `/api/v1/admin/analytics` | Admin | Returns cohort KPIs, breakdowns, trends, scatter data, percentiles, and correlation matrix |
| `GET` | `/api/v1/admin/assessments` | Admin | Returns paginated, searchable assessment records |
| `GET` | `/api/v1/admin/assessments/export` | Admin | Streams a CSV export with formula prefixes neutralized (`=`, `+`, `-`, `@`, `\t`, `\r`) |
| `DELETE` | `/api/v1/admin/assessments/{id}` | Admin | Deletes one assessment record |
| `GET` | `/api/v1/admin/users` | Admin | Returns paginated, filterable student accounts |
| `DELETE` | `/api/v1/admin/users/{id}` | Admin | Deletes a student account and cascades its assessments (self-deletion blocked) |

## Database and PostgreSQL / Supabase Migration

Local development defaults to SQLite at `backend/turulab.db`, initialized automatically on FastAPI startup.

To deploy against PostgreSQL 15+ or Supabase:

1. Apply [database/migrations/001_initial_schema.sql](../database/migrations/001_initial_schema.sql). It creates `public.profiles`, `public.predictions`, role-escalation protection triggers, Row Level Security (RLS) policies, and three analytics views (`v_psqi_component_summary`, `v_cohort_program_summary`, `v_monthly_sleep_trends`).
2. Set `DATABASE_URL` in `backend/.env` to your PostgreSQL connection string (for example, `postgresql+psycopg://user:password@host:5432/dbname`).
3. Note: SQLAlchemy uses `psycopg` or another PostgreSQL driver if `DATABASE_URL` is changed from SQLite; install the driver in `backend/pyproject.toml` before connecting to PostgreSQL.

Analytical reference queries matching the schema live in `database/queries/`:
- `psqi_component_stats.sql`
- `sleep_trends.sql`
- `user_demographics.sql`

## Environment Variables

### `backend/.env` (see [backend/.env.example](../backend/.env.example))

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `development` | Runtime environment label |
| `DATABASE_URL` | `sqlite:///./turulab.db` | Local SQLite path or PostgreSQL URL |
| `JWT_SECRET` | dev placeholder | Replace with a long random string outside local development |
| `CORS_ORIGINS` | `["http://localhost:5173","http://127.0.0.1:5173"]` | JSON array of allowed browser origins |

### `frontend/.env` (see [frontend/.env.example](../frontend/.env.example))

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | empty string | Leave empty locally so Vite proxies `/api` to `127.0.0.1:8000`; set to the backend origin in production builds |
