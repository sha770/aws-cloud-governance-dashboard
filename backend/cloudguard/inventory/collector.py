import boto3


def count_paginated_resources(client, operation, result_key):
    paginator = client.get_paginator(operation)

    total = 0

    for page in paginator.paginate():
        total += len(page.get(result_key, []))

    return total


def collect_inventory():
    session = boto3.Session()

    ec2 = session.client("ec2")
    s3 = session.client("s3")
    iam = session.client("iam")
    lambda_client = session.client("lambda")
    elbv2 = session.client("elbv2")

    inventory = {}

    # EC2 instances
    ec2_count = 0

    paginator = ec2.get_paginator("describe_instances")

    for page in paginator.paginate():
        for reservation in page["Reservations"]:
            for instance in reservation["Instances"]:
                if instance["State"]["Name"] not in (
                    "terminated",
                    "shutting-down"
                ):
                    ec2_count += 1

    inventory["ec2"] = ec2_count

    # VPCs
    inventory["vpc"] = count_paginated_resources(
        ec2, "describe_vpcs", "Vpcs"
    )

    # EBS volumes
    inventory["ebs"] = count_paginated_resources(
        ec2, "describe_volumes", "Volumes"
    )

    # S3 buckets (account-wide)
    inventory["s3"] = len(
        s3.list_buckets().get("Buckets", [])
    )

    # Security groups
    inventory["sg"] = count_paginated_resources(
        ec2, "describe_security_groups", "SecurityGroups"
    )

    # Application Load Balancers only
    alb_count = 0

    paginator = elbv2.get_paginator("describe_load_balancers")

    for page in paginator.paginate():
        for lb in page["LoadBalancers"]:
            if lb["Type"] == "application":
                alb_count += 1

    inventory["alb"] = alb_count

    # IAM roles (account-wide)
    inventory["iam"] = count_paginated_resources(
        iam, "list_roles", "Roles"
    )

    # Lambda functions
    inventory["lambda"] = count_paginated_resources(
        lambda_client, "list_functions", "Functions"
    )

    return inventory