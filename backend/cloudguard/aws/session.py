import boto3


def get_boto3_session():
    return boto3.Session()


def get_sts_client():
    session = get_boto3_session()
    return session.client("sts")