"""Run the web app and API together in a single demo container."""
import os
from pathlib import Path
import signal
import subprocess
import sys
import time
import urllib.request

root = Path(__file__).resolve().parents[1]
processes = []


def stop(*_):
    for process in reversed(processes):
        if process.poll() is None:
            process.terminate()


signal.signal(signal.SIGTERM, stop)
signal.signal(signal.SIGINT, stop)
try:
    processes.append(subprocess.Popen([sys.executable, "-m", "uvicorn", "backend.main:app",
        "--host", "127.0.0.1", "--port", "8000"], cwd=root))
    for _ in range(120):
        if processes[0].poll() is not None:
            raise SystemExit("API stopped during startup")
        try:
            urllib.request.urlopen("http://127.0.0.1:8000/api/briefings/latest", timeout=2).close()
            break
        except OSError:
            time.sleep(1)
    else:
        raise SystemExit("API startup timed out")
    processes.append(subprocess.Popen(["node", "node_modules/next/dist/bin/next", "start",
        "--hostname", "0.0.0.0", "--port", os.environ.get("PORT", "10000")], cwd=root/"frontend"))
    while all(p.poll() is None for p in processes):
        time.sleep(1)
finally:
    stop()
    for process in processes:
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            process.kill()
