from cloudguard.aws.session import get_boto3_session


def check_unattached_ebs():

    session = get_boto3_session()

    ec2 = session.client("ec2")

    paginator = ec2.get_paginator("describe_volumes")

    unattached_volumes = []

    for page in paginator.paginate(
        Filters=[
            {
                "Name": "status",
                "Values": ["available"]
            }
        ]
    ):

        for volume in page["Volumes"]:

            unattached_volumes.append(
                volume["VolumeId"]
            )

    return {
        "checkId": "unattached-ebs",
        "affectedCount": len(unattached_volumes),
        "resources": unattached_volumes
    }