from flask import Flask, request, jsonify
from cloudguard.aws.session import get_sts_client
from cloudguard.services.dashboard import get_dashboard_data
from cloudguard.services.scanner import run_scan
from cloudguard.services.timestamps import is_valid_utc_timestamp, utc_timestamp

from cloudguard.services.snapshot_store import (
    get_snapshot,
    save_snapshot,
    start_scan,
    finish_scan
)


def create_app():
    app = Flask(__name__)

    # Existing home endpoint
    @app.get("/")
    def home():
        return {
            "service": "cloudguard-api",
            "status": "running"
        }

    # Existing health endpoint
    @app.get("/api/health")
    def health():
        response = {
            "status": "ok",
            "service": "cloudguard-api",
            "time": utc_timestamp()
        }

        if request.args.get("aws") == "1":
            sts = get_sts_client()
            identity = sts.get_caller_identity()

            response["aws"] = {
                "reachable": True,
                "accountId": identity["Account"]
            }

        return response

    # Return latest saved dashboard snapshot
    @app.get("/api/dashboard")
    def dashboard():
        snapshot = get_snapshot()

        if snapshot is None:
            return jsonify({
                "error": {
                    "code": "no_snapshot",
                    "message": "No scan has been completed yet.",
                    "details": None
                }
            }), 404

        if not _is_current_dashboard_snapshot(snapshot):
            if not start_scan():
                return jsonify({
                    "error": {
                        "code": "scan_in_progress",
                        "message": "A governance scan is already running.",
                        "details": None
                    }
                }), 409

            try:
                snapshot = get_dashboard_data(run_scan())
                save_snapshot(snapshot)
            except Exception:
                app.logger.exception("Failed to refresh invalid dashboard snapshot")
                return jsonify({
                    "error": {
                        "code": "internal_error",
                        "message": "Dashboard snapshot could not be refreshed.",
                        "details": None
                    }
                }), 500
            finally:
                finish_scan()

        response = jsonify(snapshot)
        response.headers["Cache-Control"] = "no-store"

        return response

    # Trigger a fresh governance scan
    @app.post("/api/scan")
    def scan():
        if not start_scan():
            return jsonify({
                "error": {
                    "code": "scan_in_progress",
                    "message": "A governance scan is already running.",
                    "details": None
                }
            }), 409

        try:
            scan_result = run_scan()

            dashboard_data = get_dashboard_data(scan_result)

            save_snapshot(dashboard_data)

            response = jsonify(dashboard_data)
            response.headers["Cache-Control"] = "no-store"

            return response

        except Exception:
            app.logger.exception("Governance scan failed")

            return jsonify({
                "error": {
                    "code": "internal_error",
                    "message": "Governance scan failed.",
                    "details": None
                }
            }), 500

        finally:
            finish_scan()

    return app


def _is_current_dashboard_snapshot(snapshot):
    try:
        findings = snapshot["findings"]
        scan_time = snapshot["scanInfo"]["lastScan"]
        timestamps = [
            scan_time,
            *(finding["lastChecked"] for finding in findings),
            snapshot["automation"]["lambda"]["lastExecution"],
            snapshot["automation"]["eventBridge"]["lastTriggered"],
            snapshot["automation"]["eventBridge"]["nextRun"],
        ]
        required= ("severity", "status","remediationStatus","affectedCounts","checkId","title","catagory")
        expected_ids=[f"GC-00{i}" for i in range(1,7)]
        if[f["id"] for f in findings] != expected_ids:
            return False
        if any(k not in f for f in findings for k in required):
            return False    
    except (KeyError, TypeError):
        return False

    return (
        isinstance(findings, list)
        and all(isinstance(finding, dict) for finding in findings)
        and all(is_valid_utc_timestamp(value) for value in timestamps)
        and all(finding["lastChecked"] == scan_time for finding in findings)
    )