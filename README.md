# CloudGuard | AWS Cloud Governance Dashboard

**AWS resource visibility, governance findings, and manual cloud scanning using Python, Flask, boto3, React, Terraform, and AWS Lambda.**

CloudGuard is a hands-on cloud engineering portfolio project that inventories AWS resources, evaluates selected operational and security risks, and displays findings in a React dashboard. A separate AWS Lambda function can run the shared Python scanner manually without starting the website.

> **Status:** Core dashboard, API, governance checks, Terraform test fixtures, and manual Lambda execution implemented. Final regression checks, cleanup, and public deployment remain to be completed. CloudGuard is a demonstration project, not a production compliance assessment.

## Dashboard preview

![CloudGuard dashboard overview](docs/Screenshots/01-dashboard-overview.png)

### More dashboard views

**Resource summary**

![AWS resource summary](docs/Screenshots/Summary.png)

**Governance findings**

![Governance findings](docs/Screenshots/Governance_findings.png)

**Governance score**

![Governance score](docs/Screenshots/Governance_score.png)

**Security group overview**

![Security group analysis](docs/Screenshots/Security_group_Overview.png)

> Screenshots document the development/demo environment. Any remaining demo labels or simulated automation indicators in the captured UI should not be interpreted as proof of live Lambda telemetry or scheduled scanning. The backend scanner and manual Lambda invocation are separate implementations.

## Project purpose

Cloud teams need a practical way to spot unused resources, exposed network rules, and missing monitoring. CloudGuard demonstrates a focused governance workflow: **discover → evaluate → report → review**. It does not automatically change or remediate AWS resources.

## What CloudGuard does

### Resource inventory

The scanner collects counts for eight AWS resource categories:

- EC2 instances
- VPCs
- EBS volumes
- S3 buckets
- Security groups
- Application Load Balancers
- Route 53 hosted zones
- Lambda functions

### Governance checks

| Check | What it flags |
| --- | --- |
| Stopped EC2 instances | Instances in the stopped state |
| Unattached EBS volumes | Volumes not attached to an instance |
| Public S3/configuration findings | Selected bucket public-access or configuration concerns |
| Unused security groups | Security groups considered unused by project rules |
| EC2 without CloudWatch alarms | Instances without matching monitoring alarms under project logic |
| Orphaned Elastic IPs | Unassociated allocated Elastic IP addresses |

CloudGuard also analyzes security-group ingress/egress rules, internet exposure, and SSH/RDP access. Findings are presented with recommendations and contribute to a **project-defined governance score**. The score is not an official AWS compliance or audit rating.

### Dashboard and API

- React/Vite frontend with charts, inventory, findings, and governance views
- Flask backend using boto3 to query AWS APIs
- `GET /api/dashboard` to retrieve the current dashboard snapshot
- `POST /api/scan` to initiate a manual scan
- Snapshot handling to reuse available results; persistence after backend restart still requires final verification
- Existing frontend data contract preserved during backend integration

### Terraform and Lambda

- Terraform test fixtures: a temporary unattached EBS volume and unused security group with an intentionally open SSH rule (`0.0.0.0/0`) for detection testing
- Separate Terraform configuration for Lambda, IAM execution role/policies, and CloudWatch log group
- Manually invoked Lambda scanner reusing the Python scanning logic
- Separate IAM identities for read-only scanning and temporary Terraform provisioning
- No EventBridge schedule, Lambda-to-Flask integration, or automatic remediation

**Safety:** The open SSH rule is a temporary isolated demonstration fixture and must not be attached to a live workload. Test resources and demonstration Lambda should be destroyed after evidence is captured.

## Architecture

**Dashboard scan:** React UI → Flask REST API → Python/boto3 scanner → AWS APIs → Dashboard snapshot

**Independent serverless scan:** Manual Lambda invocation → `lambda_handler.py` → Shared Python scanner → AWS APIs → Lambda response / CloudWatch Logs

**Infrastructure:** Terraform → Temporary EBS/security-group fixtures and separate Lambda infrastructure

Lambda is not called by the Flask application. The dashboard's manual Refresh uses the Flask API, while Lambda is invoked independently from the AWS Console.

## Technology stack

| Area | Technology |
| --- | --- |
| UI | React, Vite, Recharts |
| API | Python, Flask |
| AWS inventory and checks | boto3 |
| Serverless execution | AWS Lambda |
| Infrastructure as code | Terraform |
| Access control | AWS IAM |
| Logs | Amazon CloudWatch Logs |
| Development | GitHub Codespaces, Git |

## Project structure

- `frontend/`: React dashboard and API integration
- `backend/cloudguard/`: AWS inventory, checks, security-group analysis, scanning services
- `backend/lambda_handler.py`: independent Lambda entry point
- `infra/test-resources/`: temporary governance test infrastructure
- `infra/lambda-scanner/`: Lambda infrastructure configuration
- [`docs/README.md`](docs/README.md): technical implementation notes, evidence index, testing, and cleanup reference
- `docs/Screenshots/`: project screenshots

## Running locally

This project was developed in GitHub Codespaces using Linux Bash.

1. Configure a least-privilege AWS read-only scanning identity using secure local credentials or Codespaces Secrets. Do not commit secrets.
2. Configure the intended AWS region; the demonstrated environment used `ap-south-1`.
3. From `backend/`, activate the existing Python virtual environment, install the dependencies in `requirements.txt`, and run the repository's Flask entry point.
4. From `frontend/`, install npm dependencies if needed and run `npm run dev`.
5. Open the forwarded Vite URL and use Refresh to request a scan.

Terraform deployment is not required simply to run the Flask/React application. For the test fixtures and Lambda deployment procedure, see [technical documentation](docs/README.md).

## Evidence and demo

The five dashboard screenshots above are embedded directly in this README, so viewers do not need to open the screenshots folder.

A short recorded demo can be linked here after recording and uploading. It is optional; the screenshots and source code already provide a browsable project overview.

## Implementation and verification status

| Item | Status |
| --- | --- |
| Eight AWS inventory categories | Implemented |
| Six governance checks and recommendations | Implemented |
| Security-group analysis and governance score | Implemented |
| Flask APIs and React integration | Implemented |
| Terraform test fixtures | Created and tested |
| Terraform-managed manual Lambda | Deployed and manually tested |
| Dashboard screenshot evidence | Captured |
| Snapshot persistence after restart | Final verification pending |
| Full UI regression and removal of residual demo labels | Final verification pending |
| Demo video and supporting AWS evidence | Optional / pending |
| Terraform teardown and IAM cleanup | Pending |
| Public website hosting | Pending |

## Scope and limitations

CloudGuard implements selected project rules, not a full AWS security posture management platform. It has no automatic remediation, database, authentication layer, EventBridge schedule, Docker deployment, or Kubernetes components. Results depend on configured AWS account/region visibility and granted IAM permissions.

A public React deployment alone will not provide live scanning: a securely hosted backend and appropriate API protections would be required. Do not expose an unrestricted AWS scan endpoint or cloud credentials on the public internet.

## Skills demonstrated

AWS operations and governance · Python automation · boto3 · Flask APIs · Terraform · IAM least privilege · AWS Lambda packaging and troubleshooting · CloudWatch Logs · Git/GitHub workflows

## Author

**Shambhavi**  
Cloud & Infrastructure Engineer | AWS • Python • Cloud Governance • Automation

---

*Independent portfolio project using temporary demonstration resources, not production workloads.*
