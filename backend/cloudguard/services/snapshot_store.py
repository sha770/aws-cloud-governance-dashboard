import threading


_latest_snapshot = None

_scan_lock = threading.Lock()


def get_snapshot():
    return _latest_snapshot


def save_snapshot(snapshot):
    global _latest_snapshot
    _latest_snapshot = snapshot


def start_scan():
    return _scan_lock.acquire(blocking=False)


def finish_scan():
    _scan_lock.release()