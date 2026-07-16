import boto3
from PIL import Image
from io import BytesIO
import urllib.parse
import os

s3 = boto3.client("s3")


def lambda_handler(event, context):

    record = event["Records"][0]

    bucket = record["s3"]["bucket"]["name"]
    key = urllib.parse.unquote_plus(
        record["s3"]["object"]["key"]
    )

    # Ignore already resized images
    if key.startswith("resized/"):
        return {
            "statusCode": 200
        }

    # Read image from S3
    response = s3.get_object(
        Bucket=bucket,
        Key=key
    )

    image = Image.open(
        BytesIO(response["Body"].read())
    )

    if image.mode in ("RGBA", "P"):
        image = image.convert("RGB")

    # -----------------------------
    # Resize based on upload folder
    # -----------------------------

    if key.startswith("uploads/low/"):

        max_size = (300, 300)
        jpeg_quality = 50
        prefix = "low_"

    elif key.startswith("uploads/medium/"):

        max_size = (700, 700)
        jpeg_quality = 75
        prefix = "medium_"

    elif key.startswith("uploads/high/"):

        max_size = (1200, 1200)
        jpeg_quality = 95
        prefix = "high_"

    else:

        max_size = (700, 700)
        jpeg_quality = 75
        prefix = "medium_"

    # Keep aspect ratio
    image.thumbnail(max_size)

    # Save into memory
    buffer = BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=jpeg_quality,
        optimize=True
    )

    buffer.seek(0)

    # Original filename
    filename = os.path.basename(key)

    # Save different files
    output_key = "resized/" + prefix + filename

    s3.put_object(
        Bucket=bucket,
        Key=output_key,
        Body=buffer,
        ContentType="image/jpeg"
    )

    return {
        "statusCode": 200,
        "body": "Image resized successfully"
    }