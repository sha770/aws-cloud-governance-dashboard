from cloudguard.services.timestamps import utc_timestamp
from cloudguard.services.findings import (
    build_ec2_finding,
    build_ebs_finding,
    build_s3_finding,
    build_sg_finding,
    build_alarm_finding,
    build_eip_finding
)
from cloudguard.analysis.security_groups import analyze_security_groups


def get_dashboard_data(scan_result):
    counts = scan_result["inventoryCounts"]
    sg_analysis = scan_result["securityGroups"]

    return {
        "warnings": scan_result["warnings"],
        "isDemo": False,
        "account": {
            "name": "cloudguard-dev",
            "id": "123456789012",
            "region": "ap-south-1"
        },
        "scanInfo": scan_result["scanInfo"],
        "inventory": [{"key": "ec2", "label": "EC2 Instances", "count": counts["ec2"], "color": "#2563eb"},
    {"key": "vpc", "label": "VPCs", "count": counts["vpc"], "color": "#7c3aed"},
    {"key": "ebs", "label": "EBS Volumes", "count": counts["ebs"], "color": "#0891b2"},
    {"key": "s3", "label": "S3 Buckets", "count": counts["s3"], "color": "#16a34a"},
    {"key": "sg", "label": "Security Groups", "count": counts["sg"], "color": "#ea580c"},
    {"key": "alb", "label": "ALBs", "count": counts["alb"], "color": "#db2777"},
    {"key": "iam", "label": "IAM Roles", "count": counts["iam"], "color": "#ca8a04"},
    {"key": "lambda", "label": "Lambda Functions", "count": counts["lambda"], "color": "#475569"}
],
        "findings": [
            {**finding, "lastChecked": scan_result["scanInfo"]["lastScan"]}
            for finding in scan_result["findings"]
        ],
        "securityGroups": scan_result["securityGroups"],
        "automation": {
            "lambda": {
                "name": "cloudguard-governance-scanner",
                "runtime": "Python 3.12",
                "status": "Active",
                "lastExecution": utc_timestamp(),
                "lastResult": "Success",
                "durationSec": 0,
                "invocations24h": 0
            },
            "eventBridge": {
                "ruleName": "none-manual-scanner",
                "status": "Disabled",
                "schedule": "Manual",
                "lastTriggered": utc_timestamp(),
                "nextRun": utc_timestamp()
            }
        }
    }