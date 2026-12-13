from cloudguard.aws.session import get_boto3_session


def check_unused_security_groups():

    session = get_boto3_session()
    ec2 = session.client("ec2")

    # Step 1: Collect all non-default Security Groups
    security_groups = {}

    paginator = ec2.get_paginator("describe_security_groups")

    for page in paginator.paginate():
        for sg in page.get("SecurityGroups", []):

            if sg["GroupName"] != "default":
                security_groups[sg["GroupId"]] = sg

    # Step 2: Collect Security Groups attached to ENIs
    attached_sg_ids = set()

    eni_paginator = ec2.get_paginator(
        "describe_network_interfaces"
    )

    for page in eni_paginator.paginate():
        for eni in page.get("NetworkInterfaces", []):
            for group in eni.get("Groups", []):
                attached_sg_ids.add(
                    group["GroupId"]
                )

    # Step 3: Find potentially unused Security Groups
    unused_sgs = []

    for sg_id in security_groups:
        if sg_id not in attached_sg_ids:
            unused_sgs.append(sg_id)

    return {
        "checkId": "unused-sg",
        "affectedCount": len(unused_sgs),
        "resources": unused_sgs
    }