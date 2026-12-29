# AWS Winter Hacks 2026 - Deployment & Architecture Guide for WinterLens AI Pro

This guide provides step-by-step instructions for deploying the **WinterLens AI Pro** serverless backend on AWS using **AWS SAM**, **AWS Lambda**, **Amazon API Gateway**, and **Amazon S3**, fully compatible with **Windows**, macOS, and Linux.

---

## 1. Architecture Overview

```text
[ React 19 Client ]
       │
       ▼ (HTTPS / REST API)
[ Amazon API Gateway ]
       │
       ▼
[ AWS Lambda (Node.js 20.x) ] ──(Open-Meteo Live API)──> Weather Data
       │
       ├─► [ Amazon S3 Bucket ] (Generated Winter Briefing & Telemetry Reports)
       └─► [ Amazon CloudWatch ] (Structured JSON Logging & Telemetry)
```

---

## 2. Prerequisites

Before deploying on AWS, ensure you have installed:
1. **Node.js (v20+ LTS)**
2. **AWS CLI** (configured with your AWS credentials via `aws configure`)
3. **AWS SAM CLI** (`sam --version`)
4. **Docker Desktop** (required by AWS SAM CLI to build and run Lambda functions locally on Windows/Mac/Linux)

---

## 3. Configuration & Environment Variables

### Environment Variables (`template.yaml` & Lambda Environment)
- `REPORT_BUCKET_NAME`: Automatically resolved by SAM from the created Amazon S3 bucket (`!Ref WeatherReportsBucket`).

### Local Environment (`.env.example`)
Never commit private AWS credentials or API keys. Copy `.env.example` to `.env`:
```env
# Optional server keys
GEMINI_API_KEY="your-gemini-api-key"
```

---

## 4. Local Testing with AWS SAM (Windows & Mac/Linux)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build the SAM Application
On **Windows (PowerShell / CMD)** or Mac/Linux:
```bash
sam build
```

### Step 3: Run API Locally
```bash
sam local start-api
```
This spins up a local HTTP server at `http://127.0.0.1:3000/`.

### Step 4: Test Endpoints
- **Weather Telemetry Proxy:**
  ```bash
  curl "http://127.0.0.1:3000/api/weather?lat=25.1785&lon=75.8288"
  ```
- **Active Fog Alerts:**
  ```bash
  curl "http://127.0.0.1:3000/api/alerts"
  ```
- **Archive Weather Report to S3:**
  ```bash
  curl -X POST "http://127.0.0.1:3000/api/reports/save" -H "Content-Type: application/json" -d '{"city":"Kota","temp":14.5,"visibility":300}'
  ```

---

## 5. Deploying to AWS Cloud (Production)

### Step 1: Guided Deployment
Run the following command in your terminal (Windows PowerShell or Bash):
```bash
sam deploy --guided
```

During the guided setup, SAM will prompt you for:
- **Stack Name:** `winterlens-ai-prod`
- **AWS Region:** `ap-south-1` (Mumbai) or your preferred region.
- **Confirm changes before deploy:** `Y`
- **Allow SAM CLI IAM role creation:** `Y`
- **Disable rollback:** `N`
- **Save arguments to configuration file (`samconfig.toml`):** `Y`

### Step 2: Retrieve the API Gateway Endpoint
Once deployment completes successfully, SAM outputs the API Gateway Invoke URL:
```text
Outputs:
  WinterLensApiEndpoint : https://<api-id>.execute-api.<region>.amazonaws.com/Prod/
```

---

## 6. Amazon S3 Report Storage & CloudWatch Logging

- **Amazon S3:** Generated winter reports and telemetry snapshots posted to `/api/reports/save` are automatically securely archived to the private S3 bucket (`winterlens-weather-reports-<account-id>-<region>`).
- **CloudWatch Logs:** Lambda execution logs structured in JSON format (`timestamp`, `service`, `path`, `method`, `queryParams`) can be viewed in the AWS CloudWatch Console under `/aws/lambda/winterlens-ai-prod-WeatherFunction`.
