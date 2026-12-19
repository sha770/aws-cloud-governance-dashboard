# CloudGuard Governance Rules

[Documentation index](README.md) · [Project README](../README.md)

## Inventory (8 categories)
1. EC2 instances
2. VPCs
3. EBS volumes
4. S3 buckets
5. Security groups
6. Application Load Balancers
7. Route 53 hosted zones
8. Lambda functions

Inventory counts provide visibility; they do not automatically indicate noncompliance. Counts depend on configured account, region and IAM permissions.

## Governance checks (6)

| Check | Intended detection | Operational interpretation / limitations |
| --- | --- | --- |
| Stopped EC2 | EC2 instances in stopped state | May be intentionally stopped; review ownership and retention |
| Unattached EBS | Volumes not attached to instances | May be intentionally retained for recovery or migration |
| Public S3/configuration | Selected S3 public access or configuration gaps | Must inspect bucket policies and public-access controls; do not infer all public buckets from one flag |
| Unused security groups | Groups considered unused by the check | Confirm actual network-interface associations and exceptions |
| EC2 without CloudWatch alarms | Instances with missing matching alarms | Verify alarm matching criteria, monitoring conventions and intended exceptions |
| Orphaned Elastic IPs | Allocated EIPs without associations | Check intentional reservations and possible charges |

The **exact predicates** should be read from `backend/cloudguard/checks/*.py` before documenting detailed edge cases or asserting 100% detection coverage.

## Security-group analysis
`backend/cloudguard/analysis/security_groups.py` evaluates inbound/outbound rules, internet-facing CIDRs and exposure associated with SSH (TCP/22) and RDP (TCP/3389). The test fixture intentionally creates an unused security group with an SSH rule from `0.0.0.0/0` to demonstrate detection. It is **not** attached to a production instance.

## Findings and recommendations
The scanner formats governance findings and recommendations for the existing frontend contract. A finding is an indicator requiring review, not an instruction to automatically delete or modify a resource. CloudGuard does not remediate resources.

## Governance score
The dashboard presents a project-defined score derived from findings. It is not a formal AWS Security Hub score, regulatory assessment, or audit result. A captured UI explanation showed illustrative severity deductions (Critical 15, High 10, Medium 5, Low 2); **do not publish these as verified backend weights until the actual scoring code and API output are compared**.

## Verification with temporary test resources
1. Confirm Terraform-created 1 GiB EBS volume is unattached.
2. Confirm test security group is unused and permits SSH from `0.0.0.0/0`.
3. Run a fresh dashboard scan through `POST /api/scan` or the Refresh button.
4. Check that relevant EBS/SG findings and security-group analysis appear.
5. Compare score and findings with the current API response, not just old screenshots.
6. Save sanitized evidence before `terraform destroy`.

## Known limitations
- No scheduled scans or automatic remediation.
- No guarantee of complete AWS account, organization, or region coverage.
- No production-grade exception/approval workflow.
- Some findings require human validation to avoid false positives.
- Snapshot persistence after a Flask restart remains a verification item.
