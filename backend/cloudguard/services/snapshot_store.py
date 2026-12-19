import json
import threading
from pathlib import Path

SNAPSHOT_FILE = (
    Path(__file__).resolve().parents[2] / "snapshot.json"
)

_latest_snapshot = None
_scan_lock = threading.Lock()


def get_snapshot():
    global _latest_snapshot

    if _latest_snapshot is not None:
        return _latest_snapshot

    if SNAPSHOT_FILE.exists():
        try:
            with SNAPSHOT_FILE.open("r", encoding="utf-8") as file:
                _latest_snapshot = json.load(file)
                return _latest_snapshot
        except (OSError, ValueError):
            return None

    return None


def save_snapshot(snapshot):
    global _latest_snapshot

    temp_file = SNAPSHOT_FILE.with_suffix(".json.tmp")

    with temp_file.open("w", encoding="utf-8") as file:
        json.dump(snapshot, file, indent=2)

    temp_file.replace(SNAPSHOT_FILE)
    _latest_snapshot = snapshot


def start_scan():
    return _scan_lock.acquire(blocking=False)


def finish_scan():
    _scan_lock.release()