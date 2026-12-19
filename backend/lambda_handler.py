import logging

from cloudguard.services.scanner import run_scan

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


def lambda_handler(event, context):

    logger.info("CloudGuard governance scan started")

    result = run_scan()

    findings = result["findings"]

    summary = {
        "status": result["scanInfo"]["status"],
        "resourcesScanned": result["scanInfo"]["resourcesScanned"],
        "openFindings": sum(
            1 for finding in findings
            if finding["status"] == "Open"
        ),
        "durationSec": result["scanInfo"]["durationSec"],
        "warnings": result["warnings"]
    }

    logger.info("CloudGuard scan completed: %s", summary)

    return summary