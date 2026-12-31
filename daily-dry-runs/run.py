"""Run local, non-production checks and optionally save a daily summary."""
import argparse
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
IST = timezone(timedelta(hours=5, minutes=30))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--record", action="store_true", help="Save a dated Markdown summary")
    args = parser.parse_args()
    npm = shutil.which("npm")
    node = shutil.which("node")
    checks = [
        ("Backend pytest", [sys.executable, "-m", "pytest", "backend", "-q"], ROOT),
        ("Frontend TypeScript", [npm or "npm", "run", "typecheck"], ROOT / "frontend"),
        ("Decision Lab and heart tests", [node or "node", "--experimental-strip-types", "--test",
          "tests/decision-engine.test.mjs", "tests/heart-effects.test.mjs"], ROOT / "frontend"),
    ]
    started = datetime.now(IST)
    results = []
    with tempfile.TemporaryDirectory(prefix="medisavoir-dry-") as temp:
        env = os.environ.copy()
        for key in ("MEDISAVOIR_DATABASE_URL", "MEDISAVOIR_TEST_DATABASE_URL",
                    "MEDISAVOIR_INLINE_BRIEFINGS", "MEDISAVOIR_SEED_DEMO"):
            env.pop(key, None)
        env["MEDISAVOIR_DB"] = str(Path(temp) / "dry.sqlite3")
        env["INNOVEXA_DB"] = env["MEDISAVOIR_DB"]
        for label, command, cwd in checks:
            print(f"\n--- {label} ---", flush=True)
            begin = time.monotonic()
            try:
                result = subprocess.run(command, cwd=cwd, env=env, check=False)
                status = "PASS" if result.returncode == 0 else f"FAIL (exit {result.returncode})"
            except OSError as exc:
                print(exc, file=sys.stderr)
                status = "UNAVAILABLE"
            results.append((label, status, round(time.monotonic() - begin, 1)))
    lines = [f"# Dry run - {started:%Y-%m-%d}", "",
             f"Started: {started:%A, %Y-%m-%d %H:%M IST}", "",
             "| Check | Result | Seconds |", "| --- | --- | ---: |"]
    lines += [f"| {label} | {status} | {seconds} |" for label, status, seconds in results]
    lines += ["", "Local checks only. PostgreSQL integration is skipped without a test database.", ""]
    report = "\n".join(lines)
    print("\n" + report)
    if args.record:
        folder = ROOT / "daily-dry-runs" / "reports"
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{started:%Y-%m-%d}.md").write_text(report, encoding="utf-8")
    return 0 if all(status == "PASS" for _, status, _ in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
