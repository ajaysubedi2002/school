import json
import os
import time

import boto3
from botocore.config import Config
from botocore.exceptions import (
    ClientError,
    ConnectionClosedError,
    EndpointConnectionError,
    ReadTimeoutError,
)


def required_env(name):
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"{name} must be set")
    return value


bucket = required_env("RUSTFS_BUCKET_NAME")
endpoint = required_env("RUSTFS_ENDPOINT")
access_key = required_env("RUSTFS_ACCESS_KEY")
secret_key = required_env("RUSTFS_SECRET_KEY")
scheme = "https" if os.getenv("RUSTFS_USE_HTTPS") == "1" else "http"

s3 = boto3.client(
    "s3",
    endpoint_url=f"{scheme}://{endpoint}",
    aws_access_key_id=access_key,
    aws_secret_access_key=secret_key,
    region_name="us-east-1",
    config=Config(
        connect_timeout=2,
        read_timeout=5,
        retries={"total_max_attempts": 1},
        s3={"addressing_style": "path"},
    ),
)

for attempt in range(30):
    try:
        s3.list_buckets()
        break
    except (
        ConnectionClosedError,
        EndpointConnectionError,
        ReadTimeoutError,
    ) as error:
        if attempt == 29:
            raise RuntimeError("S3-compatible storage did not become available") from error
        time.sleep(2)

try:
    s3.head_bucket(Bucket=bucket)
except ClientError as error:
    code = error.response.get("Error", {}).get("Code")
    if code not in {"404", "NoSuchBucket"}:
        raise
    try:
        s3.create_bucket(Bucket=bucket)
    except ClientError as create_error:
        code = create_error.response.get("Error", {}).get("Code")
        if code not in {"BucketAlreadyExists", "BucketAlreadyOwnedByYou"}:
            raise

s3.put_bucket_policy(
    Bucket=bucket,
    Policy=json.dumps(
        {
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Effect": "Allow",
                    "Principal": "*",
                    "Action": "s3:GetObject",
                    "Resource": f"arn:aws:s3:::{bucket}/*",
                }
            ],
        }
    ),
)
