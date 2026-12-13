from datetime import datetime

import cloudguard
from cloudguard.services.snapshot_store import save_snapshot


def test_dashboard_timestamps_are_utc_and_findings_use_scan_time(monkeypatch):
    scan_time = "2026-12-13T12:30:00Z"
    scan_result = {
        "warnings": [],
        "inventoryCounts": {
            "ec2": 1,
            "vpc": 1,
            "ebs": 1,
            "s3": 1,
            "sg": 1,
            "alb": 1,
            "iam": 1,
            "lambda": 1,
        },
        "securityGroups": {"totals": {}, "rules": []},
        "scanInfo": {"lastScan": scan_time},
        "findings": [
            {"id": "GC-001", "lastChecked": "2026-12-13 12:00:00"},
            {"id": "GC-002", "lastChecked": None},
        ],
    }
    monkeypatch.setattr(cloudguard, "run_scan", lambda: scan_result)

    with cloudguard.create_app().test_client() as client:
        response = client.post("/api/scan")

    assert response.status_code == 200
    data = response.get_json()
    timestamps = [
        data["scanInfo"]["lastScan"],
        data["automation"]["lambda"]["lastExecution"],
        data["automation"]["eventBridge"]["lastTriggered"],
        data["automation"]["eventBridge"]["nextRun"],
        *(finding["lastChecked"] for finding in data["findings"]),
    ]

    assert data["findings"] == [
        {"id": "GC-001", "lastChecked": scan_time},
        {"id": "GC-002", "lastChecked": scan_time},
    ]
    for timestamp in timestamps:
        assert timestamp.endswith("Z")
        datetime.fromisoformat(timestamp.replace("Z", "+00:00"))


def test_dashboard_snapshot_is_valid_after_scan(monkeypatch):
    scan_time = "2026-12-13T12:30:00Z"
    scan_result = {
        "warnings": [],
        "inventoryCounts": {
            "ec2": 0,
            "vpc": 0,
            "ebs": 0,
            "s3": 0,
            "sg": 0,
            "alb": 0,
            "iam": 0,
            "lambda": 0,
        },
        "securityGroups": {"totals": {}, "rules": []},
        "scanInfo": {"lastScan": scan_time},
        "findings": [],
    }
    monkeypatch.setattr(cloudguard, "run_scan", lambda: scan_result)

    with cloudguard.create_app().test_client() as client:
        assert client.post("/api/scan").status_code == 200
        response = client.get("/api/dashboard")

    assert response.status_code == 200
    assert response.get_json()["scanInfo"]["lastScan"] == scan_time


def test_dashboard_replaces_stale_snapshot_before_returning_it(monkeypatch):
    scan_time = "2026-12-13T12:30:00Z"
    stale_snapshot = {
        "findings": [[{"id": "GC-001", "lastChecked": None}]],
        "scanInfo": {"lastScan": "invalid"},
    }
    fresh_scan = {
        "warnings": [],
        "inventoryCounts": {
            "ec2": 0,
            "vpc": 0,
            "ebs": 0,
            "s3": 0,
            "sg": 0,
            "alb": 0,
            "iam": 0,
            "lambda": 0,
        },
        "securityGroups": {"totals": {}, "rules": []},
        "scanInfo": {"lastScan": scan_time},
        "findings": [{"id": "GC-001", "lastChecked": None}],
    }
    save_snapshot(stale_snapshot)
    monkeypatch.setattr(cloudguard, "run_scan", lambda: fresh_scan)

    with cloudguard.create_app().test_client() as client:
        response = client.get("/api/dashboard")

    assert response.status_code == 200
    data = response.get_json()
    assert data["findings"] == [{"id": "GC-001", "lastChecked": scan_time}]
