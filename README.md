<div align="center">

# MÉDISAVOIR

**Live demo** · [Open MÉDISAVOIR on Render](https://medisavoir-demo.onrender.com/)

### AI-Powered Smart Pharmacy Intelligence

**Intelligence Behind Every Inventory Decision.**

Created & developed by **Kumar Subodh**

</div>

---

## Overview

MÉDISAVOIR is a local-first pharmacy inventory intelligence prototype. It brings medicine and batch records, stock movements, expiry monitoring, procurement records and demand projections into a clinical-style workspace.

The current build is a development prototype using SQLite and seeded demonstration data. It is not a deployed commercial healthcare system. Do not enter patient information.

## Current features

- Command center with inventory value, low-stock counts, expiry distribution, stock health, movement and demand charts.
- Medicine and batch editing, registration and stock movement recording.
- FEFO allocation preview and stock issue across unexpired batches.
- Expiry center with 30-, 60- and 90-day filters and a clickable calendar heatmap.
- Supplier directory, purchase order creation and partial or full receiving into batches.
- Aggregate and per-medicine demand forecasting using linear trends and weekday adjustments.
- Replenishment suggestions based on supplier lead time, a seven-day buffer, unexpired stock and outstanding orders.
- Editable supplier records and lead times. Planning uses the most recent order supplier, then the most recent batch supplier, with a 14-day default.
- Holdout mean absolute error (MAE) and a prior-week baseline for comparison.
- Inventory CSV, Excel and PDF exports, category-value drill-downs, ABC and slow-moving stock analysis.
- Inventory notifications and browser-local display preferences.
- Interactive forecast chart with an indicative holdout-error band.
- Green anatomical heart GLB with slow rotation, a holographic rim, DNA helix, floating capsules, ECG trace and a static reduced-motion fallback.
- White edge highlights, red accents and a double-pulse heartbeat on the anatomical heart and atlas heart. The atlas heartbeat respects reduced-motion preferences.
- Interactive green 3D mannequin on the homepage with selectable brain, lung, heart and stomach regions. Organ panels show educational medicine examples and link to NHS information.
- Anatomical GLB layers for organs, muscles, bones, vessels and nerves. Drag to rotate and select regions including the arms, legs and intestines. Model attribution is in [ATTRIBUTION.md](frontend/public/models/marrow/ATTRIBUTION.md).
- Decision Lab with a FEFO what-if simulator, expiry rescue queue, stock runway, reorder gap, supplier delay stress, capital concentration, demand variability, movement signals, batch explorer, coverage comparison, expiry exposure map and downloadable daily briefing.
- Decision Lab estimates use available recent movement history and are for planning. Simulations do not change stock records.
- Decision Lab demand rates use all recorded movements from the last 28 days, independently of the 100-row activity list.
- The expiry exposure map separates 61–90 days from 91+ days for clear bucket boundaries.
- API tests covering inventory workflows and forecasting.

## Interface and motion

- The homepage and command center include interactive heart, lung and brain particle reveals. The homepage also includes a capsule study.
- Glass surfaces, 3D tile tilt, magnetic and liquid button effects, sliding navigation pills and animated search and menus are shared across the interface.
- Purchase orders show status filters and received-unit progress. Creating an order, receiving stock and confirming a FEFO issue use hold-to-confirm controls with a keyboard and assistive-technology alternative.
- Workspace loading uses skeleton placeholders and actions show progress while requests run. Reduced-motion preferences disable decorative motion.

## Run locally

### Free Render demo

The repository includes `render.yaml` and `Dockerfile.render` for one free Render
web service. It runs the web app and API together with seeded SQLite demo data.
The filesystem is ephemeral, so changes can be lost when the instance restarts
or sleeps. The daily briefing runs after 06:00 Asia/Kolkata when the instance is
awake and catches up on wake. It is not an always-on scheduler. Do not enter
patient or other sensitive data. The PostgreSQL/Celery Compose setup below is
available for persistent local deployments.

Render free web services can spin down after inactivity. See the
[Render free instance limits](https://render.com/docs/free).

### Docker Compose

From the repository root, run `docker compose up --build -d`. Open
http://localhost:3000 and the API documentation at http://localhost:8000/docs.
The stack includes PostgreSQL, Redis, the API, the web app, a Celery worker and
Celery Beat. Beat schedules an inventory briefing at 06:00 Asia/Kolkata each day.
View the latest result under **Decision Lab → Daily briefing**. To generate one
immediately, run `docker compose exec worker celery -A backend.jobs:app call backend.jobs.create_daily_briefing`.
Use `docker compose logs worker beat` to view job activity and `docker compose down`
to stop services. The PostgreSQL volume persists across restarts.

Compose seeds demonstration data on an empty database by default. Set
`MEDISAVOIR_SEED_DEMO=0` before starting for an empty workspace. Set
`POSTGRES_PASSWORD` to override the local demonstration password. Use a simple
URL-compatible value for this Compose setup. `MEDISAVOIR_DATABASE_URL` selects
PostgreSQL for other installations and `MEDISAVOIR_REDIS_URL` selects the broker.
Existing SQLite data is not automatically copied to PostgreSQL.

The Compose setup is a local demonstration deployment. Public hosting, operational
monitoring and a production healthcare deployment remain outside this setup.

### SQLite development

Requirements are Python 3.11 or newer, Node.js 20.9 or newer, and npm.

From the repository root, start the API in one terminal.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000
```

In a second terminal, start the frontend.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open http://localhost:3000 for the landing page or http://localhost:3000/workspace for the command center. API documentation is available at http://localhost:8000/docs.

For a local production-style run, install the Python requirements and run `npm ci` in the frontend directory. Then run this command from the repository root.

```powershell
.\.venv\Scripts\python.exe scripts/run_local.py
```

The runner builds the frontend and starts both services. Use --skip-build to reuse an existing build. Stop with Ctrl+C.

The first API start creates a local SQLite database with clearly labelled demo records. Set MEDISAVOIR_DB to a different file path to use a separate database. Existing INNOVEXA_DB settings and the legacy database remain supported. A new path is seeded on first startup.

On macOS or Linux, use `source .venv/bin/activate` and run the same Python module commands with `python`.

## Verification

From the repository root:

```powershell
.\.venv\Scripts\python.exe -m pytest backend -q
Set-Location frontend
npm run typecheck
npm run build
```

Decision Lab calculation tests require Node.js 22.6 or newer.

```powershell
node --experimental-strip-types --test tests/decision-engine.test.mjs
node --experimental-strip-types --test tests/heart-effects.test.mjs
```

The PostgreSQL integration test runs when `MEDISAVOIR_TEST_DATABASE_URL` points
to a disposable PostgreSQL database. It creates and removes its own test schema.
Without that variable, the test is skipped. GitHub Actions runs it with a
PostgreSQL service.
The workflow also builds the Compose stack and checks the web API and briefing worker.

## Architecture

| Layer | Current implementation |
| --- | --- |
| Web | Next.js App Router, React, TypeScript, responsive CSS |
| Visuals | Three.js and React Three Fiber |
| API | FastAPI and Pydantic |
| Storage | SQLite for local development or PostgreSQL for Compose |
| Jobs | Celery worker and Beat with Redis |
| Forecasting | Python ordinary least squares with weekday residual adjustments |
| Tests | Pytest and FastAPI TestClient |

```text
Next.js workspace
       |
    FastAPI
       |
       +-- Medicines, batches and stock movements
       +-- Suppliers and purchase orders
       +-- Expiry analytics and forecasting
       +-- Daily briefings
       |
  SQLite / PostgreSQL

Celery Beat -> Redis -> Celery worker -> database
```

The frontend proxies API requests to the local service on port 8000. The anatomical heart is a decorative visualization and has no clinical meaning. Forecasts support inventory planning and require sufficient historical movement data. They do not provide prescribing advice.

## Roadmap

1. Extend FEFO allocation to additional stock workflows and batch reporting.
2. Extend procurement workflows and inventory reporting.
3. Improve per-medicine forecast evaluation and refine supplier lead-time estimates.
4. Expand accessibility and automated browser tests.
5. Prepare production hosting and operational deployment documentation.

PostgreSQL, Redis, Celery and Docker Compose are available for local deployment.
The public Render demo uses an ephemeral SQLite database. Production hosting remains a future step.

## Daily progress

See [DAILY_PROGRESS.md](DAILY_PROGRESS.md) for dated work summaries and verification results.

## Ownership

Created and developed by **Kumar Subodh**.



### Visual asset

The anatomical heart mesh and fallback image are derived from the [Anatomical Human Heart model](https://mint.gg/free-3d-models/anatomical-human-heart), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The application applies a green material to the mesh and uses a recoloured static image for reduced motion or unavailable WebGL.
