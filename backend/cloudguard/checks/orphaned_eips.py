from cloudguard.aws.session import get_boto3_session


def check_orphaned_eips():

    session = get_boto3_session()

    ec2 = session.client("ec2")

    response = ec2.describe_addresses()

    orphaned_eips = []

    for address in response.get("Addresses", []):

        if (
            not address.get("AssociationId")
            and not address.get("InstanceId")
            and not address.get("NetworkInterfaceId")
        ):

            orphaned_eips.append(
                address.get("AllocationId")
                or address["PublicIp"]
            )

    return {
        "checkId": "orphaned-eip",
        "affectedCount": len(orphaned_eips),
        "resources": orphaned_eips
    }