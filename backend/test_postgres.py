"""Opt-in integration test against a disposable PostgreSQL database."""
import os
from uuid import uuid4
from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from . import database, main


@pytest.mark.skipif(not os.environ.get("MEDISAVOIR_TEST_DATABASE_URL"), reason="No PostgreSQL test database configured")
def test_postgres_inventory_workflow(monkeypatch):
    import psycopg
    from psycopg import sql
    from psycopg.conninfo import make_conninfo

    url = os.environ["MEDISAVOIR_TEST_DATABASE_URL"]
    schema = "test_" + uuid4().hex
    with psycopg.connect(url, autocommit=True) as admin:
        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
        try:
            monkeypatch.setattr(database, "DATABASE_URL", make_conninfo(url, options=f"-csearch_path={schema}"))
            database.initialize()
            client = TestClient(main.app)
            med = client.post("/api/medicines", json={"name":"A", "generic_name":"A", "category":"Test"}).json()["id"]
            batch = client.post("/api/batches", json={"medicine_id":med, "batch_number":"B", "quantity":10,
                "expiry":(date.today()+timedelta(days=30)).isoformat(), "unit_cost":2}).json()["id"]
            assert client.post("/api/issue", json={"medicine_id":med, "quantity":4}).status_code == 201
            snapshot = client.get("/api/workspace").json()
            assert snapshot["batches"][0]["id"] == batch
            assert snapshot["batches"][0]["quantity"] == 6
            assert client.get("/api/reports/inventory").json()["total_value"] == 12
        finally:
            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))
