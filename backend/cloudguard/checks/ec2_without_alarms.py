from cloudguard.aws.session import get_boto3_session


def check_ec2_without_alarms():

    session = get_boto3_session()

    ec2 = session.client("ec2")
    cloudwatch = session.client("cloudwatch")

    # Step 1: Collect running EC2 instances
    running_instances = set()

    ec2_paginator = ec2.get_paginator("describe_instances")

    for page in ec2_paginator.paginate(
        Filters=[
            {
                "Name": "instance-state-name",
                "Values": ["running"]
            }
        ]
    ):
        for reservation in page.get("Reservations", []):
            for instance in reservation.get("Instances", []):
                running_instances.add(instance["InstanceId"])

    # Step 2: Identify instances covered by alarms
    monitored_instances = set()

    alarm_paginator = cloudwatch.get_paginator("describe_alarms")

    for page in alarm_paginator.paginate(
        AlarmTypes=["MetricAlarm"]
    ):
        for alarm in page.get("MetricAlarms", []):

            # Standard metric alarms
            for dimension in alarm.get("Dimensions", []):
                if dimension.get("Name") == "InstanceId":
                    monitored_instances.add(
                        dimension["Value"]
                    )

            # Metric-math alarms
            for metric_query in alarm.get("Metrics", []):
                metric = metric_query.get(
                    "MetricStat", {}
                ).get("Metric", {})

                for dimension in metric.get("Dimensions", []):
                    if dimension.get("Name") == "InstanceId":
                        monitored_instances.add(
                            dimension["Value"]
                        )

    # Step 3: Find instances without alarms
    unmonitored_instances = sorted(
        running_instances - monitored_instances
    )

    return {
        "checkId": "ec2-no-alarms",
        "affectedCount": len(unmonitored_instances),
        "resources": unmonitored_instances
    }