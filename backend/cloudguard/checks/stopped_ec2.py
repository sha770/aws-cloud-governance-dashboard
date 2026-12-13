from cloudguard.aws.session import get_boto3_session


def check_stopped_ec2():

    session = get_boto3_session()
    ec2 = session.client("ec2")

    paginator = ec2.get_paginator("describe_instances")

    stopped_instances = []

    for page in paginator.paginate(
        Filters=[
            {
                "Name": "instance-state-name",
                "Values": ["stopped"]
            }
        ]
    ):
        for reservation in page.get("Reservations", []):
            for instance in reservation.get("Instances", []):

                stopped_instances.append(
                    instance["InstanceId"]
                )

    return {
        "checkId": "stopped-ec2",
        "affectedCount": len(stopped_instances),
        "resources": stopped_instances
    }