# CloudGuard | AWS Cloud Governance Dashboard

**An AWS governance portfolio project built with Python, Flask, boto3, React, Terraform, and AWS Lambda.**

CloudGuard provides a single dashboard for viewing AWS resource inventory, identifying selected governance risks, and reviewing actionable findings. It combines a manually refreshed web dashboard with a separately invokable serverless scanner.

> **Project status:** Core scanner, dashboard integration, Terraform test infrastructure, and manual Lambda execution have been implemented. Final end-to-end regression testing, public hosting, and cleanup are separate finishing steps. This is a portfolio demonstration, not a production security or compliance certification tool.

## Why I built this

Cloud teams need visibility into unused resources, potentially risky network configurations, and gaps in operational monitoring. CloudGuard demonstrates how AWS APIs can be used to turn infrastructure inventory into a focused governance review without introducing a large management platform.

## Features

### AWS resource inventory

Collects and summarizes eight AWS resource categories:

- Amazon EC2 instances
- Amazon VPCs
- Amazon EBS volumes
- Amazon S3 buckets
- Amazon EC2 security groups
- Application Load Balancers
- Amazon Route 53 hosted zones
- AWS Lambda functions

### Governance findings

Implements six project-defined checks:

1. **Stopped EC2 instances** — visibility into potentially idle compute.
2. **Unattached EBS volumes** — identifies storage not attached to an instance.
3. **S3 public-access/configuration findings** — highlights selected bucket exposure or configuration gaps.
4. **Unused security groups** — identifies groups without current attachments under the project's check logic.
5. **EC2 instances without CloudWatch alarms** — surfaces monitoring coverage gaps.
6. **Unassociated Elastic IPs** — highlights allocated addresses not associated with a resource.

CloudGuard also analyzes security-group rules, including inbound/outbound rule counts, internet exposure, and SSH/RDP exposure. Findings are presented with recommendations and contribute to a **project-defined governance score**. The score is an illustrative indicator, not an AWS Security Hub or regulatory compliance score.

### Scanning and dashboard behavior

- Flask REST API exposes `GET /api/dashboard` for the current dashboard snapshot.
- `POST /api/scan` starts a manual AWS scan.
- The React/Vite frontend consumes the Flask API and displays inventory, findings, charts, and governance indicators.
- The implementation includes snapshot handling to reduce unnecessary scans; persistence across backend restarts remains a final verification item.
- The UI is designed to show real API data rather than briefly presenting demo inventory during loading.

### Terraform and serverless demonstration

- Terraform provisions **temporary test fixtures**: an unattached EBS volume and a security group with a deliberately open SSH ingress rule for governance detection.
- A separate Terraform configuration provisions a **manual AWS Lambda governance scanner**, its execution IAM role/policies, and CloudWatch logging resources.
- The Lambda handler reuses the Python governance scanner and can be invoked independently of the website.
- No EventBridge schedule or automatic remediation is included in the current project scope.
- Test fixtures and the demonstration Lambda are intended to be destroyed after evidence is captured.

> **Security note:** The open SSH rule exists only as a temporary, isolated test finding. Do not attach that security group to a live instance. Remove all test resources after the demonstration.

## Architecture

**Interactive dashboard path**

`React / Vite UI → Flask REST API → Python scanner (boto3) → AWS APIs`

**Independent manual scan path**

`AWS Lambda test invocation → Lambda handler → Shared Python scanner (boto3) → AWS APIs → Lambda response / CloudWatch Logs`

**Infrastructure-as-code path**

`Terraform → Temporary governance test resources + Lambda execution infrastructure`

The Flask application and Lambda function are separate entry points to the scanner. Lambda is **not** triggered by Flask, and there is **no scheduled EventBridge scan** in this version.

## Technology stack

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Frontend | React, Vite, Recharts | Dashboard and visualizations |
| Backend | Python, Flask | REST API and scan orchestration |
| AWS integration | boto3 | Read-only AWS inventory and governance checks |
| Serverless | AWS Lambda | Independent, manual scan execution |
| Infrastructure | Terraform | Reproducible temporary resources and Lambda setup |
| IAM | AWS IAM | Separate scanner and provisioning permissions |
| Logging | Amazon CloudWatch Logs | Lambda execution troubleshooting |
| Development | GitHub Codespaces, Git | Development and version control |

## Repository organization

Key paths in this repository:

- `frontend/` — existing React dashboard and API integration
- `backend/cloudguard/` — inventory collection, checks, analysis, and scan services
- `backend/lambda_handler.py` — Lambda entry point
- `infra/test-resources/` — temporary AWS governance test fixtures
- `infra/lambda-scanner/` — manual Lambda deployment configuration
- `docs/` — evidence screenshots and supporting project documentation (add during final documentation)

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/dashboard` | Return the available dashboard snapshot |
| `POST` | `/api/scan` | Run a fresh governance scan |

The backend follows the existing frontend's expected response contract rather than redesigning the frontend around new API structures.

## Local development

The project was developed in **GitHub Codespaces (Linux Bash)**. Use the dependency files and entry points present in your checked-out repository.

1. Configure AWS credentials for a **read-only scanning identity** through secure local configuration or Codespaces Secrets. Never commit access keys.
2. Set the intended AWS region, for example `ap-south-1` for the demonstrated environment.
3. Install backend dependencies in a Python virtual environment and start the Flask application using the repository's existing backend entry point.
4. In a separate terminal, install frontend dependencies and run `npm run dev` from `frontend/`.
5. Open the forwarded Vite port, load the dashboard, and use Refresh to request a fresh scan.

**Access control:** The scanner identity should have only the AWS read permissions required for its inventory/checks. A separate, temporary provisioning identity is used for Terraform. Terraform deployment is optional for running the local dashboard.

## Evidence and demo

Screenshots captured before Terraform cleanup will be stored in `docs/screenshots/`:

1. `01-dashboard-overview.png` — inventory and governance summary
2. `02-governance-findings.png` — findings and recommendations
3. `03-security-group-analysis.png` — internet-facing SSH risk
4. `04-scan-refresh.png` — successful manual dashboard refresh
5. `05-terraform-resources.png` — temporary infrastructure in AWS
6. `06-terraform-plan.png` — Terraform-managed infrastructure evidence
7. `07-lambda-success.png` — successful manual Lambda test and summary
8. `08-cloudwatch-logs.png` — Lambda execution logs

Add images to this section after capturing and reviewing them. A short demo video can be linked here later; it is not required to understand the project.

## Validation checklist

- [x] Implement eight inventory categories and six governance checks
- [x] Connect React dashboard to Flask API
- [x] Implement manual API scanning and security-group analysis
- [x] Provision Terraform governance test fixtures
- [x] Deploy and manually test the Lambda scanner
- [ ] Verify saved snapshot behavior after a backend restart
- [ ] Complete final dashboard, finding, score, and refresh regression tests
- [ ] Capture sanitized AWS Console and dashboard screenshots
- [ ] Verify CloudWatch evidence and record demo if desired
- [ ] Destroy temporary Terraform resources and remove provisioning credentials
- [ ] Deploy and verify a public website, if a suitable hosting configuration is selected

## Limitations and design decisions

- **Scope:** Selected governance checks, not comprehensive AWS security coverage.
- **Score:** Project-defined; not an official compliance rating.
- **Scan model:** Manual API scans and manual Lambda invocations. No scheduled EventBridge trigger.
- **AWS access:** Results depend on granted IAM permissions and the scanner's configured account/region behavior.
- **Operations:** No automatic remediation, database, authentication system, Kubernetes, or Docker deployment is included.
- **Public hosting:** A deployed React frontend alone cannot perform live AWS scans; the Flask backend must also be securely hosted and connected. Any public deployment must avoid exposing privileged scan actions or AWS credentials.
- **Demo fixtures:** Intentionally insecure test settings are temporary and should be removed after recording evidence.

## What this project demonstrates

- Translating AWS operational concerns into practical governance checks
- Using boto3 and Python to inspect cloud resources
- Designing Flask APIs around an existing frontend contract
- Separating read-only scanning permissions from Terraform provisioning permissions
- Packaging a shared Python scanner for AWS Lambda
- Managing reproducible infrastructure with Terraform
- Diagnosing real IAM, Terraform state, and Lambda dependency errors

## Author

**Shambhavi**  
Cloud & Infrastructure Engineer | AWS • Python • Cloud Governance • Automation

---

*CloudGuard is an independent portfolio project. AWS resources shown in screenshots are demonstration resources, not production workloads.*
