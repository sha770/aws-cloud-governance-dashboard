from cloudguard.checks.unattached_ebs import check_unattached_ebs
from cloudguard.checks.orphaned_eips import check_orphaned_eips
from cloudguard.checks.stopped_ec2 import check_stopped_ec2
from cloudguard.checks.unused_security_groups import (
    check_unused_security_groups
)
from cloudguard.checks.ec2_without_alarms import (
    check_ec2_without_alarms
)
from cloudguard.checks.public_s3 import check_public_s3
from cloudguard.services.timestamps import utc_timestamp
def build_ebs_finding():

    result = check_unattached_ebs()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    return {
        "id": "GC-002",
        "checkId": "unattached-ebs",
        "title": "Unattached EBS Volumes",
        "category": "Cost",
        "severity": "Medium",
        "affectedCount": affected_count,
        "status": status,
        "recommendation": (
            "Snapshot volumes you may need, then delete "
            "unattached volumes to stop paying for idle storage."
        ),
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }
def build_eip_finding():

    result = check_orphaned_eips()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    recommendation = (
        "Release any Elastic IP that is not associated "
        "with an instance or network interface."
        if affected_count > 0
        else "No action needed. Release any Elastic IP that is "
             "not associated with an instance or network interface."
    )

    return {
        "id": "GC-006",
        "checkId": "orphaned-eip",
        "title": "Orphaned Elastic IPs",
        "category": "Cost",
        "severity": "Low",
        "affectedCount": affected_count,
        "status": status,
        "recommendation": recommendation,
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }    

def build_ec2_finding():

    result = check_stopped_ec2()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    return {
        "id": "GC-001",
        "checkId": "stopped-ec2",
        "title": "Stopped EC2 Instances",
        "category": "Cost",
        "severity": "Medium",
        "affectedCount": affected_count,
        "status": status,
        "recommendation": (
            "Terminate instances that are no longer needed, "
            "or snapshot and remove them. "
            "Attached EBS volumes keep incurring cost."
        ),
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }    

def build_sg_finding():

    result = check_unused_security_groups()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    return {
        "id": "GC-004",
        "checkId": "unused-sg",
        "title": "Unused Security Groups",
        "category": "Security",
        "severity": "Low",
        "affectedCount": affected_count,
        "status": status,
        "recommendation": (
            "Review security groups not attached to any "
            "network interface. Check other references "
            "before deleting unused groups."
        ),
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }    
def build_alarm_finding():

    result = check_ec2_without_alarms()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    return {
        "id": "GC-005",
        "checkId": "ec2-no-alarms",
        "title": "EC2 Instances Without CloudWatch Alarms",
        "category": "Operations",
        "severity": "High",
        "affectedCount": affected_count,
        "status": status,
        "recommendation": (
            "Create CloudWatch alarms for CPU, status checks "
            "and disk so failures are detected before users notice."
        ),
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }    
def build_s3_finding():

    result = check_public_s3()

    affected_count = result["affectedCount"]

    status = "Open" if affected_count > 0 else "Resolved"

    last_checked = utc_timestamp()

    severity = (
        "Critical"
        if result["publicBuckets"]
        else "High"
        if affected_count > 0
        else "Critical"
    )

    return {
        "id": "GC-003",
        "checkId": "public-s3",
        "title": "Public S3 Buckets / Public Access Configuration",
        "category": "Security",
        "severity": severity,
        "affectedCount": affected_count,
        "status": status,
        "recommendation": (
            "Enable S3 Block Public Access at account and "
            "bucket level and review bucket policies and ACLs."
        ),
        "resources": result["resources"],
        "remediationAvailable": False,
        "remediationStatus": "Not Available",
        "lastChecked": last_checked
    }    