"""Scheduled inventory summaries for the optional Redis/Celery deployment."""
from datetime import datetime, timedelta, timezone
import json
import os
from zoneinfo import ZoneInfo

from celery import Celery
from celery.schedules import crontab

from .database import connect

app = Celery("medisavoir", broker=os.environ.get("MEDISAVOIR_REDIS_URL", "redis://localhost:6379/0"))
app.conf.update(
    timezone="Asia/Kolkata",
    beat_schedule={"daily-inventory-briefing": {
        "task": "backend.jobs.create_daily_briefing",
        "schedule": crontab(hour=6, minute=0),
    }},
)


def build_briefing(day):
    from .planning import build_plans
    from .reporting import inventory_report

    with connect() as db:
        medicines = [dict(r) for r in db.execute("SELECT * FROM medicines ORDER BY name").fetchall()]
        batches = [dict(r) for r in db.execute("SELECT * FROM batches").fetchall()]
        movements = [dict(r) for r in db.execute("""SELECT v.*, b.medicine_id FROM movements v
            JOIN batches b ON b.id=v.batch_id WHERE v.kind='out'""").fetchall()]
        orders = [dict(r) for r in db.execute("""SELECT o.*,
            COALESCE((SELECT SUM(r.quantity) FROM order_receipts r WHERE r.order_id=o.id),
              CASE WHEN o.status='Received' THEN o.quantity ELSE 0 END) AS received_quantity FROM orders o""").fetchall()]
        suppliers = [dict(r) for r in db.execute("SELECT * FROM suppliers").fetchall()]
        report = inventory_report(db)
    plans = build_plans(medicines, batches, movements, orders, suppliers)
    near = [b for b in batches if b["quantity"] > 0 and day.isoformat() <= b["expiry"] <= (day+timedelta(days=30)).isoformat()]
    return {"day": day.isoformat(), "stock_value": report["total_value"], "near_expiry_batches": len(near),
            "replenishment": sorted([{"medicine": p["name"], "units": p["suggested_units"]} for p in plans
                                     if p["suggested_units"]], key=lambda p: -p["units"])[:10]}


def save_daily_briefing(day=None):
    day = day or datetime.now(ZoneInfo("Asia/Kolkata")).date()
    payload = build_briefing(day)
    with connect() as db:
        db.execute("""INSERT INTO daily_briefings(day,created_at,payload) VALUES(?,?,?)
            ON CONFLICT(day) DO UPDATE SET created_at=excluded.created_at, payload=excluded.payload""",
            (day.isoformat(), datetime.now(timezone.utc).isoformat(), json.dumps(payload)))
    return payload


@app.task(name="backend.jobs.create_daily_briefing")
def create_daily_briefing():
    return save_daily_briefing()
