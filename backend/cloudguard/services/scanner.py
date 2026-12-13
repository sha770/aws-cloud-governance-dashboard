import logging
import time

from cloudguard.inventory.collector import collect_inventory

from cloudguard.services.findings import (
    build_ec2_finding,
    build_ebs_finding,
    build_s3_finding,
    build_sg_finding,
    build_alarm_finding,
    build_eip_finding,
)

from cloudguard.analysis.security_groups import analyze_security_groups
from cloudguard.services.timestamps import utc_timestamp


logger = logging.getLogger(__name__)


def run_scan():

    start_time = time.monotonic()
    scan_time = utc_timestamp()

    warnings = []
    partial = False

    # Step 1: Inventory
    inventory = collect_inventory()

    # Step 2: Governance checks
    findings = []

    checks = [
        ("stopped-ec2", build_ec2_finding),
        ("unattached-ebs", build_ebs_finding),
        ("public-s3", build_s3_finding),
        ("unused-sg", build_sg_finding),
        ("ec2-no-alarms", build_alarm_finding),
        ("orphaned-eip", build_eip_finding),
    ]

    for check_id, check_function in checks:

        try:
            finding = check_function()
            finding["lastChecked"] = scan_time
            findings.append(finding)

        except Exception as error:
            partial = True

            logger.exception(
                "Governance check failed: %s",
                check_id
            )

            warnings.append({
                "check": check_id,
                "code": type(error).__name__,
                "message": "Governance check could not be completed."
            })

    # Step 3: Security Group Analysis
    try:
        security_groups = analyze_security_groups()

    except Exception as error:
        partial = True

        logger.exception("Security group analysis failed")

        warnings.append({
            "check": "security-group-analysis",
            "code": type(error).__name__,
            "message": "Security group analysis could not be completed."
        })

        security_groups = {
            "totals": {
                "inbound": 0,
                "outbound": 0,
                "riskyInbound": 0,
                "openToWorld": 0,
                "ssh": 0,
                "rdp": 0
            },
            "rules": []
        }

    # Step 4: Duration
    duration = round(time.monotonic() - start_time, 2)

    # Step 5: Scan Summary
    scan_info = {
        "lastScan": scan_time,
        "status": "Partial" if partial else "Completed",
        "resourcesScanned": sum(inventory.values()),
        "durationSec": duration
    }

    return {
        "inventoryCounts": inventory,
        "findings": findings,
        "securityGroups": security_groups,
        "scanInfo": scan_info,
        "warnings": warnings
    }