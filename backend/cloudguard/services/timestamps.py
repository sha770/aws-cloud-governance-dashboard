from datetime import datetime, timezone


def utc_timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace(
        "+00:00", "Z"
    )


def is_valid_utc_timestamp(value):
    if not isinstance(value, str) or not value.endswith("Z"):
        return False

    try:
        datetime.fromisoformat(value[:-1] + "+00:00")
    except ValueError:
        return False

    return True
