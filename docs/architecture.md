# CloudGuard Architecture

[Documentation index](README.md) · [Project README](../README.md)

## Purpose
CloudGuard is a portfolio AWS governance application. It collects AWS resource inventory and evaluates selected operational/security checks using boto3, exposes results through Flask, and renders them in the pre-existing React/Vite dashboard. A separately invoked AWS Lambda function reuses the scanner. 

## Components and flows

### Dashboard path
1. React/Vite loads the app and requests `GET /api/dashboard`.
2. Flask returns the available snapshot in the frontend's expected shape.
3. When no snapshot is available, the frontend may initiate `POST /api/scan`; Refresh also calls that endpoint.
4. The Python scan orchestrator calls boto3 inventory collection, six checks, and security-group analysis.
5. Findings, recommendations, score, timing, and warnings are formatted for the dashboard.
6. The UI displays resource cards, charts, findings, and scan information.

`React → Flask API → scan orchestrator → boto3 → AWS APIs → formatted snapshot → React`

### Independent Lambda path
1. User manually invokes `cloudguard-governance-scanner` in AWS Lambda Console with `{}`.
2. `backend/lambda_handler.py` imports the shared scanner code.
3. Scanner reads AWS resources using the Lambda execution role.
4. Lambda returns a summary and writes execution logs to CloudWatch Logs.

`Lambda manual Test → lambda_handler → shared scanner → AWS APIs → Lambda response / CloudWatch Logs`

**Not implemented:** EventBridge scheduling, Flask calling Lambda, Lambda updating the dashboard, automatic remediation, database persistence, authentication, or a multi-service architecture.

## Responsibilities

| Location | Responsibility |
| --- | --- |
| `frontend/` | React components, charts, page navigation, API fetches and loading states |
| `frontend/vite.config.js` | Development `/api` proxy to Flask |
| `backend/cloudguard/inventory/collector.py` | boto3 inventory collection |
| `backend/cloudguard/checks/` | Six governance checks |
| `backend/cloudguard/analysis/security_groups.py` | Security-group rule exposure analysis |
| `backend/cloudguard/services/scanner.py` | Scan orchestration, timing, warnings |
| `backend/cloudguard/services/dashboard.py` | Frontend-facing dashboard data formatting |
| `backend/cloudguard/services/snapshot_store.py` | Snapshot handling; restart persistence needs final verification |
| `backend/lambda_handler.py` | Lambda entry point |
| `infra/test-resources/` | Terraform demonstration EBS and security group |
| `infra/lambda-scanner/` | Terraform Lambda, IAM and logs |

## IAM boundaries
- A read-only scanner identity is used for development inventory/checks.
- A separate temporary `cloudguard-terraform` profile is used to provision and destroy AWS test resources.
- The Lambda uses an execution role with the read access its scanner needs and CloudWatch logging permissions.
- Never use production secrets in screenshots or commits. Never replace least-privilege identities with AdministratorAccess just to solve a denied API call.

## Region and account behavior
The test environment used `ap-south-1`. Region-specific resources and global AWS services do not have identical API scope. Check actual collector code before claiming cross-region or multi-account coverage.

## UI accuracy
The frontend was initially generated with mock/demo content. Startup data loading was changed to prefer the real Flask API, but residual labels such as `Refresh demo scan`, simulated automation status, or a fake account ID may remain in captured screenshots. Those labels are **not** evidence that Lambda is integrated with the website or EventBridge is scheduled. Correct these UI labels and verify both pages before public deployment.

## Public hosting limitation
A static React deployment alone cannot scan AWS. A hosted Flask backend would need securely managed credentials and protection for `/api/scan` (e.g., authentication, authorization and rate limiting). Public hosting is a future finishing task, not an already completed feature.
