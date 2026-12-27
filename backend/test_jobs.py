from datetime import date, timedelta

from fastapi.testclient import TestClient

from . import jobs, main
from .database import connect, initialize


def test_daily_briefing_is_saved_and_replaced(tmp_path, monkeypatch):
    path = tmp_path / "briefings.sqlite3"
    initialize(path)
    for module in (jobs, main):
        monkeypatch.setattr(module, "connect", lambda: connect(path))
    with connect(path) as db:
        db.execute("INSERT INTO medicines(id,name,generic_name,category) VALUES(1,'A','A','Test')")
        db.execute("INSERT INTO batches(medicine_id,batch_number,quantity,expiry,unit_cost) VALUES(1,'B',5,?,2)",
                   ((date.today()+timedelta(days=10)).isoformat(),))
    client = TestClient(main.app)
    assert client.get("/api/briefings/latest").json()["briefing"] is None
    first = jobs.save_daily_briefing(date.today())
    assert first["stock_value"] == 10
    assert first["near_expiry_batches"] == 1
    jobs.save_daily_briefing(date.today())
    with connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM daily_briefings").fetchone()[0] == 1
    assert client.get("/api/briefings/latest").json()["briefing"] == first
