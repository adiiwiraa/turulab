set windows-shell := ["powershell.exe", "-NoLogo", "-Command"]

# List available recipes.
default:
    @just --list

# Install frontend and backend dependencies.
setup:
    bun install --cwd frontend
    uv sync --directory backend --python 3.13

# Install optional notebook dependencies into backend/.venv.
setup-notebook:
    uv sync --directory backend --python 3.13 --group notebook

# Run FastAPI backend and Vite frontend together.
dev:
    python scripts/dev.py

# Run Vite frontend dev server only.
web:
    bun run --cwd frontend dev

# Run FastAPI backend dev server only.
api:
    uv run --directory backend --no-sync uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Seed local SQLite database with dev admin and demo student accounts.
seed:
    uv run --directory backend --no-sync python scripts/seed_local.py

# Run backend pytest suite.
test:
    uv run --directory backend --no-sync pytest -v

# Run frontend ESLint checks.
lint:
    bun run --cwd frontend lint

# Type-check and build frontend production bundle.
build:
    bun run --cwd frontend build

# Run backend tests, frontend lint, and frontend production build.
check: test lint build

# Regenerate backend/app/data/model_card.json from thesis notebook outputs.
export-model-card:
    uv run --directory backend --no-sync python scripts/export_model_card.py
