from botocore.exceptions import ClientError

from cloudguard.aws.session import get_boto3_session


PUBLIC_GROUPS = {
    "http://acs.amazonaws.com/groups/global/AllUsers",
    "http://acs.amazonaws.com/groups/global/AuthenticatedUsers",
}

BPA_KEYS = (
    "BlockPublicAcls",
    "IgnorePublicAcls",
    "BlockPublicPolicy",
    "RestrictPublicBuckets",
)


def get_bpa(client, **kwargs):
    try:
        response = client.get_public_access_block(**kwargs)
        return response["PublicAccessBlockConfiguration"]

    except ClientError as error:
        code = error.response["Error"]["Code"]

        if code in (
            "NoSuchPublicAccessBlockConfiguration",
            "NoSuchPublicAccessBlockConfigurationException",
        ):
            return {key: False for key in BPA_KEYS}

        raise


def check_public_s3():
    session = get_boto3_session()

    s3 = session.client("s3")
    sts = session.client("sts")
    s3control = session.client("s3control")

    account_id = sts.get_caller_identity()["Account"]

    account_bpa = get_bpa(
        s3control,
        AccountId=account_id
    )

    affected_buckets = []
    public_buckets = []
    configuration_gaps = []

    buckets = s3.list_buckets().get("Buckets", [])

    for bucket in buckets:
        name = bucket["Name"]

        location = s3.get_bucket_location(
            Bucket=name
        ).get("LocationConstraint")

        region = location or "us-east-1"

        if region == "EU":
            region = "eu-west-1"

        regional_s3 = session.client(
            "s3",
            region_name=region
        )

        bucket_bpa = get_bpa(
            regional_s3,
            Bucket=name
        )

        effective_bpa = {
            key: bool(account_bpa.get(key, False))
            or bool(bucket_bpa.get(key, False))
            for key in BPA_KEYS
        }

        policy_public = False

        try:
            policy_response = regional_s3.get_bucket_policy_status(
                Bucket=name
            )

            policy_public = policy_response[
                "PolicyStatus"
            ].get("IsPublic", False)

        except ClientError as error:
            code = error.response["Error"]["Code"]

            if code not in (
                "NoSuchBucketPolicy",
                "NoSuchBucketPolicyStatus",
            ):
                raise

        acl_response = regional_s3.get_bucket_acl(
            Bucket=name
        )

        public_acl = any(
            grant.get("Grantee", {}).get("URI")
            in PUBLIC_GROUPS
            and grant.get("Permission") in (
                "READ",
                "WRITE",
                "READ_ACP",
                "WRITE_ACP",
                "FULL_CONTROL",
            )
            for grant in acl_response.get("Grants", [])
        )

        policy_exposure = (
            policy_public
            and not effective_bpa["RestrictPublicBuckets"]
        )

        acl_exposure = (
            public_acl
            and not effective_bpa["IgnorePublicAcls"]
        )

        potential_public = (
            policy_exposure or acl_exposure
        )

        bpa_gap = not all(effective_bpa.values())

        if potential_public:
            public_buckets.append(name)

        if bpa_gap:
            configuration_gaps.append(name)

        if potential_public or bpa_gap:
            affected_buckets.append(name)

    return {
        "checkId": "public-s3",
        "affectedCount": len(affected_buckets),
        "resources": affected_buckets,
        "publicBuckets": public_buckets,
        "configurationGaps": configuration_gaps,
    }