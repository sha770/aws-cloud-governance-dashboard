# CloudGuard Project Notes — Development, Issues, Fixes, Lessons

[Documentation index](README.md) · [Project README](../README.md)

**Purpose:** A practical handoff for returning to the project after a break, rebuilding it after teardown, and preparing for technical interviews. These are development notes, not proof that every final verification has been completed.

## Project decisions
- Cloud governance, not a React showcase or enterprise platform.
- Reuse existing React/Vite UI and its API contract; adapt Flask backend to it.
- Python + Flask + boto3 scanner, six checks, eight inventory categories, security-group analysis and project-defined score.
- Manual Flask scan plus independent manually invoked Lambda. No EventBridge scheduling, no Lambda-to-Flask integration.
- Terraform limited to demonstration test resources and Lambda/IAM/logs; two separate states.
- No Docker, database, authentication, Kubernetes, or automatic remediation in this version.
- Use Codespaces/Linux Bash and personal/test AWS resources only.

## Development milestones

1. **Backend foundation:** Flask app/health endpoint and AWS identity verification.
2. **Inventory:** boto3 collector for eight resource categories.
3. **Governance:** six checks, findings, recommendations, security-group analysis, scan orchestration.
4. **API:** `GET /api/dashboard` and `POST /api/scan`.
5. **Frontend:** React API integration, loading/error handling, manual Refresh.
6. **Snapshot:** in-memory store and proposed JSON persistence; restart persistence still needs explicit verification.
7. **Terraform test fixtures:** unattached EBS, unused security group, public SSH rule.
8. **Terraform Lambda:** IAM execution role, governance policy, Lambda function and logs.
9. **Lambda runtime:** rebuilt package with Flask dependencies; manual Lambda test reported successful.
10. **Git:** excluded Terraform provider binaries, ZIP and state; pushed source and five dashboard screenshots.
11. **Documentation:** root README and technical notes; video, teardown and public hosting still pending.

## Troubleshooting journal

### 1. AWS region not configured
**Symptom:** boto3 could not reliably resolve region.  
**Fix:** Configure `AWS_DEFAULT_REGION=ap-south-1` in the Codespaces environment.  
**Lesson:** AWS credentials and region are separate configuration concerns.

### 2. Flask ↔ Vite connectivity
**Symptom:** API requests/curl failed due to development host/proxy address mismatch.  
**Fix:** Match Vite's local IPv4 binding and `/api` proxy to the running Flask server on port 5000. Inspect `frontend/vite.config.js`.  
**Lesson:** Frontend dev-server binding, proxy target and Codespaces port forwarding are separate layers.

### 3. Demo data flashed before real data
**Symptom:** UI initially showed mock inventory while an AWS scan ran for minutes.  
**Fix discussed/implemented:** Initialize dashboard state as `null`, show loading/error states, fetch `/api/dashboard`, scan only when needed, remove initial `getDemoSnapshot()` display.  
**Pending:** Verify snapshot JSON persistence after Flask restart; remove remaining hard-coded `Demo data`, `Refresh demo scan`, simulated automation text and misleading Lambda telemetry without redesigning the UI.

### 4. Terraform test-resource partial apply
**Symptom:** EBS and security group created, then SG operation failed with missing `ec2:RevokeSecurityGroupEgress`. A security group was tainted.  
**Fix:** Update the narrowly scoped provisioning policy, inspect Terraform state and plan, then complete SG/SSH rule creation.  
**Lesson:** Terraform apply is not atomic; resources can be created before an error.

### 5. Lambda code-signing IAM read denied
**Symptom:** Terraform apply/plan failed on `lambda:GetFunctionCodeSigningConfig`.  
**Fix:** Confirm custom provisioning policy, effective permissions and correct `cloudguard-terraform` identity. AWS CLI was unavailable in Codespaces, so boto3 direct calls with a named profile were used. Direct Lambda read succeeded.  
**Lesson:** A policy simulator showing Allowed does not replace testing the actual principal/session and request.

### 6. Tainted Lambda after failed apply
**Symptom:** Terraform plan showed `1 to add, 1 to destroy`, with `aws_lambda_function.scanner is tainted`.  
**Fix:** Confirm Lambda existed and was readable, run `terraform untaint aws_lambda_function.scanner`, then `terraform plan` showed no changes.  
**Lesson:** Inspect a replacement plan before applying; untaint only if the actual resource is healthy.

### 7. Lambda import failure
**Symptom:** Lambda Test failed: `Runtime.ImportModuleError: No module named 'flask'`.  
**Cause:** Shared scanner package imported Flask but deployment ZIP did not contain it.  
**Fix:** Rebuild the ZIP with Flask and boto3, update Lambda via Terraform, then retest.  
**Lesson:** Lambda needs all runtime dependencies inside its deployment artifact or layers; a working local virtual environment is not automatically included.

### 8. GitHub push rejected: 674 MB provider
**Symptom:** `GH001: Large files detected`, Terraform AWS provider binary exceeded GitHub's 100 MB file limit.  
**Cause:** `.terraform/`, Terraform state and Lambda ZIP were accidentally tracked.  
**Fix:** Back up state outside repository, ignore generated artifacts, remove from Git tracking and ensure rejected commits containing the binary are not pushed.  
**Lesson:** `.gitignore` prevents future tracking but does not remove existing history. Terraform state may contain sensitive data.

### 9. Local laptop push rejected
**Symptom:** `fetch first` / non-fast-forward after screenshots were committed locally.  
**Fix:** Pull/rebase remote `main` safely, resolve any conflicts, then push; never force push merely to upload screenshots.  
**Lesson:** Local clone and Codespaces are separate working copies; pull before pushing when both are active.

### 10. Screenshots missing from Codespaces
**Symptom:** Screenshots uploaded from laptop appeared on GitHub but not in Codespaces Explorer.  
**Fix:** From a clean Codespaces worktree, `git pull origin main`.  
**Lesson:** A GitHub push does not automatically update another clone.

## Repeatable commands and references

See [Deployment and Cleanup](deployment-and-cleanup.md) for the complete, copyable commands for:
- Fresh Python/Node environment setup
- boto3 AWS identity check without AWS CLI
- Lambda ZIP regeneration and `unzip -l` verification
- `terraform init`, `fmt`, `validate`, `plan`, `apply`
- `terraform untaint` only when justified
- Separate `terraform plan -destroy` and `terraform destroy` operations
- Safe state backup and `.gitignore` checks

**Critical:** Do not assume Terraform state is available after a fresh clone. If the original AWS resources still exist, do not recreate them using an empty state.

## Evidence and screenshots
Five images were uploaded to `docs/Screenshots/`:
- `01-dashboard-overview.png`
- `Summary.png`
- `Governance_findings.png`
- `Governance_score.png`
- `Security_group_Overview.png`

They are embedded in the root README. Before teardown, also preserve sanitized AWS Console EBS/SG screenshots, Lambda success output and CloudWatch logs if possible. The existing screenshots may contain demo/simulated UI labels; do not present those as proof of real scheduling.

## Pending work (do not mark done prematurely)
- [ ] Test backend restart and snapshot reuse
- [ ] Remove/correct residual demo labels and fake automation information
- [ ] Verify both frontend pages, real findings, score, Refresh and error states
- [ ] Preserve AWS Console/Lambda/CloudWatch evidence before teardown
- [ ] Optional 3–5 minute demo video and README link
- [ ] Destroy both Terraform stacks and verify AWS resources removed
- [ ] Remove temporary provisioning IAM user/keys and check Billing
- [ ] Decide secure backend/frontend hosting and verify public deployment

## Interview explanations
- **Why boto3?** Programmatic AWS inventory and repeatable checks.
- **Why Flask?** Thin REST layer around scanner logic and existing React data contract.
- **Why Lambda?** Show an independently invokable serverless entry point to the same Python scanner, without needing the website running.
- **Why separate IAM identities?** Least privilege and clear separation between read-only scans and resource provisioning.
- **Why Terraform?** Reproducible temporary fixtures and serverless infrastructure; safe cleanup through state.
- **Why no EventBridge?** Manual Lambda execution was sufficient for the frozen portfolio scope.
- **Why no database?** Avoid unnecessary infrastructure; snapshot handling sufficed for the demonstration, subject to restart verification.
- **What did debugging demonstrate?** IAM evaluation, Terraform partial applies/taint, Lambda packaging, Vite proxy issues, and Git hygiene.

### IAM Credentials Cleanup

After successfully destroying both Terraform stacks:

1. Verify that all temporary AWS resources have been removed.
2. Deactivate and delete the access keys associated with the temporary `cloudguard-terraform` IAM user.
3. Delete the provisioning IAM user and any unused custom managed policies.
4. Deactivate or remove the `cloudguard-dev` scanner credentials when scanning is no longer required.
5. Remove obsolete local AWS profiles and Codespaces Secrets.
6. Review AWS Billing and Cost Explorer for unexpected remaining charges.

**Important:** Never delete provisioning credentials before Terraform cleanup is complete. Fresh least-privilege credentials will be required if the infrastructure is recreated later.