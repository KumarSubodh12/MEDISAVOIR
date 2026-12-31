# Daily dry runs

Run from the repository root with Python 3.11+, Node.js 22.6+ and the project dependencies installed.

```powershell
python daily-dry-runs/run.py
python daily-dry-runs/run.py --record
```

The first command prints results. The second also writes or replaces the report for the current date in Asia/Kolkata under `reports/`. Use the project virtual environment's Python if needed. Install backend dependencies from `backend/requirements.txt` and frontend dependencies with `npm ci` in `frontend/`.

Checks cover backend pytest, frontend TypeScript and the Decision Lab and heart unit tests. The runner uses a temporary SQLite path and excludes external database settings. PostgreSQL integration is skipped. These checks do not publish or change the deployment. Only summaries are saved; inspect terminal output for failures.
