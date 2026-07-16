# 🖼️ AWS Serverless Image Resizer

A serverless image resizing application built using **AWS Lambda**, **Amazon S3**, **Python (Pillow)**, and a simple HTML/CSS/JavaScript frontend.

Users upload an image through the web interface. The image is automatically stored in Amazon S3, which triggers AWS Lambda to resize the image and save it into the `resized/` folder.

---

# 📷 Project Demo

## User Interface

![UI](screenshots/ui.png)

---

## Amazon S3 Bucket

![S3 Bucket](screenshots/s3-bucket.png)

---

## AWS Lambda Function

![Lambda](screenshots/lambda.png)

---

## Resized Image Output

![Resized Image](screenshots/resized-image.png)

---

# 🚀 Features

- Upload images through a web interface
- Drag & Drop image upload
- Automatic image resizing
- Event-driven serverless architecture
- Amazon S3 ObjectCreated trigger
- AWS Lambda processing
- Resized images stored automatically
- Built with Python Pillow

---

# ☁️ AWS Services Used

- Amazon S3
- AWS Lambda
- IAM
- CloudWatch

---

# 💻 Technologies

- HTML
- CSS
- JavaScript
- Python
- Pillow
- Boto3

---

# 📁 Project Structure

```
frontend/
│── index.html
│── style.css
└── script.js

lambda/
└── lambda_function.py

screenshots/

README.md
```

---

# 🔄 Workflow

```
User

↓

Frontend

↓

Amazon S3 Upload

↓

S3 Event Trigger

↓

AWS Lambda

↓

Resize Image

↓

Store into resized/

↓

Download Resized Image
```

---

# 📚 Learning Outcomes

- Serverless Computing
- AWS Lambda Triggers
- Amazon S3 Events
- Image Processing using Pillow
- IAM Permissions
- CloudWatch Monitoring

---

# 🔮 Future Improvements

- Multiple image sizes
- Image compression
- Image format conversion
- Watermark support
- CloudFront CDN

---

# 👨‍💻 Author

**Pranav Sutar**