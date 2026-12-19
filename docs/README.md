# CloudGuard Documentation

[← Main GitHub README](../README.md)

This folder contains the technical explanation, reproducible setup/cleanup commands, governance-rule reference, and development lessons for CloudGuard.

| Document | Contents |
| --- | --- |
| [Architecture](architecture.md) | React/Flask/boto3 data flow, Lambda, IAM and design boundaries |
| [Governance Rules](governance-rules.md) | Eight inventory categories, six checks, SG analysis and score limitations |
| [Deployment and Cleanup](deployment-and-cleanup.md) | Fresh clone, backend/frontend setup, Lambda ZIP build, Terraform apply/destroy, rebuilding after teardown |
| [Project Notes](PROJECT_NOTES.md) | Milestones, errors, fixes, interview talking points and pending verification |
| [Screenshots](Screenshots/) | Five captured dashboard views, also displayed directly in the main README |

## Project status

**Implemented:** boto3 inventory, governance checks, security-group analysis, Flask dashboard/scan API, React integration, Terraform test fixtures and manually invoked Lambda.

**Still to verify or complete:** Snapshot persistence after restart, remaining demo labels, final UI regression, optional video, AWS cleanup and public hosting.

## Returning after a break?

1. Read [Project Notes](PROJECT_NOTES.md) for what happened and why.
2. Follow [Deployment and Cleanup](deployment-and-cleanup.md) to run or rebuild the project.
3. Check the real AWS account/region, original Terraform state and credentials before provisioning or destroying anything.
4. Remember: `lambda_package.zip`, `.terraform/`, Terraform state, credentials and local snapshots are intentionally excluded from Git.

## Screenshot names (case-sensitive)

- `Screenshots/01-dashboard-overview.png`
- `Screenshots/Summary.png`
- `Screenshots/Governance_findings.png`
- `Screenshots/Governance_score.png`
- `Screenshots/Security_group_Overview.png`

The folder is **`Screenshots`** with a capital `S`; don't change its capitalization without updating README links.
