# CloudGuard: Setup, Lambda Packaging, Terraform Rebuild & Cleanup

[Documentation index](README.md) · [Project README](../README.md)

**Environment:** GitHub Codespaces, Linux Bash. Commands below assume the project root is `/workspaces/aws-cloud-governance-dashboard`. On another machine, substitute your actual clone path. **Never run `terraform destroy` until the demo and screenshots are saved.**

## 1. Fresh clone / Codespace setup

```bash
cd /workspaces/aws-cloud-governance-dashboard
pwd
git status
```

A fresh clone contains source code, `.tf` files and documentation, but normally **not** `.venv/`, `node_modules/`, `.terraform/`, `terraform.tfstate`, `lambda_package.zip`, local snapshots, or AWS credentials.

### Python environment

```bash
cd /workspaces/aws-cloud-governance-dashboard/backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Start Flask using the **entry point that exists in this repository**. The earlier handoff referenced `backend/app.py`; inspect it before choosing the command:

```bash
ls -l app.py run.py 2>/dev/null || true
```

If `app.py` is the runnable entry point, use `python app.py`. Do not invent or create `run.py` unless the existing application requires it.

### Frontend

In a second Codespaces terminal:

```bash
cd /workspaces/aws-cloud-governance-dashboard/frontend
npm ci
npm run dev
```

If `npm ci` fails because the repository lacks a compatible lockfile, inspect `package.json`/lockfile before using `npm install`. Vite's `/api` development proxy must point to the Flask service. Check Codespaces forwarded ports and `frontend/vite.config.js` if the API is unreachable.

### AWS scanner configuration
- Configure scanner credentials through Codespaces Secrets or a secure AWS profile, **not** in Git.
- Set `AWS_DEFAULT_REGION=ap-south-1` for the demonstrated region.
- Scanner credentials should remain read-only.
- If AWS CLI is unavailable, boto3 can check identity from the active virtual environment:

```bash
python -c "import boto3; print(boto3.client('sts').get_caller_identity()['Arn'])"
```

## 2. Lambda ZIP: regenerate from source

**Why:** The ZIP is a build artifact, not a source file. It is ignored by Git and must be rebuilt after cloning or when scanner code/dependencies change.

```bash
cd /workspaces/aws-cloud-governance-dashboard
source backend/.venv/bin/activate
rm -rf /tmp/cloudguard-lambda-build
mkdir -p /tmp/cloudguard-lambda-build
cp -r backend/cloudguard /tmp/cloudguard-lambda-build/
cp backend/lambda_handler.py /tmp/cloudguard-lambda-build/
python -m pip install --target /tmp/cloudguard-lambda-build flask boto3
cd /tmp/cloudguard-lambda-build
zip -qr /workspaces/aws-cloud-governance-dashboard/infra/lambda-scanner/lambda_package.zip .
```

**Dependency caution:** This is the packaging combination used to fix the missing Flask import. Inspect current imports and `backend/requirements.txt`; include any other third-party dependencies the scanner actually needs. Build with a Python/runtime-compatible environment for Lambda. For native compiled packages, match Lambda's runtime architecture and Linux ABI.

Verify the archive layout:

```bash
unzip -l /workspaces/aws-cloud-governance-dashboard/infra/lambda-scanner/lambda_package.zip | head -n 30
```

At ZIP root there must be `lambda_handler.py` and `cloudguard/`, not an extra `backend/` or build-directory parent. No need to manually unzip the deployment package before Terraform; `unzip -l` only inspects it.

The Lambda resource in `infra/lambda-scanner/main.tf` should reference the ZIP and a code hash such as:

```hcl
filename         = "${path.module}/lambda_package.zip"
source_code_hash = filebase64sha256("${path.module}/lambda_package.zip")
```

Check the actual Terraform configuration rather than blindly adding duplicate attributes.

## 3. Terraform profile and identity

Provisioning used a **separate** `cloudguard-terraform` AWS profile. Its credentials are temporary and must be recreated securely if deleted after cleanup. Do not reuse the read-only scanner identity to provision resources.

```bash
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_PROFILE=cloudguard-terraform
export AWS_DEFAULT_REGION=ap-south-1
python -c "import boto3; s=boto3.Session(profile_name='cloudguard-terraform'); print(s.client('sts').get_caller_identity()['Arn'])"
```

Do not paste secret values into terminals, README, issues, or screenshots. If the profile no longer exists, create a new least-privilege provisioning identity before attempting Terraform.

## 4. Terraform: rebuild after a confirmed destroy

**Important:** Only use the following as a fresh build when the old infrastructure has actually been destroyed and its Terraform state is no longer managing live resources. A new empty state does not imply AWS resources are gone. If resources still exist, recover the original state or assess import rather than applying blindly.

### Test fixtures

```bash
cd /workspaces/aws-cloud-governance-dashboard/infra/test-resources
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Inspect the plan. It should propose only the intended test EBS volume, security group, and SSH rule. Then:

```bash
terraform apply
```

### Lambda stack

First regenerate `lambda_package.zip` as shown in section 2. Then:

```bash
cd /workspaces/aws-cloud-governance-dashboard/infra/lambda-scanner
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Check the planned Lambda, IAM role/policies, and CloudWatch log group. If expected:

```bash
terraform apply
```

If the ZIP changes later, rebuild it, then run `terraform plan` and `terraform apply` again to update Lambda code.

### Manual Lambda verification
AWS Console → Lambda → region `ap-south-1` → `cloudguard-governance-scanner` → Test with `{}`. Review the returned summary and CloudWatch Logs. Lambda runs independently of Flask.

## 5. Terraform error recovery

### `AccessDenied` during apply/plan
Read the **exact** action and resource ARN in the error. Update only the relevant provisioning identity policy. For the previous failure, `lambda:GetFunctionCodeSigningConfig` was required. If a policy already allows it, verify attachment, effective policy, credentials, permissions boundary/SCP and propagation before editing again. A boto3 direct request using the named profile can isolate permission problems.

### Tainted Lambda
A failed apply may mark a created Lambda resource tainted, causing a plan of `1 to add, 1 to destroy`. Do **not** blindly apply. Confirm the resource exists and matches configuration. Only then consider:

```bash
terraform untaint aws_lambda_function.scanner
terraform plan
```

`untaint` is not a universal fix; it only removes the replacement flag and does not repair a broken resource.

### Lambda `No module named 'flask'`
Rebuild the ZIP including required dependencies; verify ZIP root layout; ensure `source_code_hash` detects the change; run `terraform plan` and apply an in-place Lambda code update. Retest in the Console.

### State preservation
Never delete or commit `terraform.tfstate`. State is sensitive and needed to manage live resources. Back it up **outside** the repository, with separate directories because both stacks use the same filename:

```bash
mkdir -p ~/cloudguard-state-backup/lambda ~/cloudguard-state-backup/test-resources
cp infra/lambda-scanner/terraform.tfstate* ~/cloudguard-state-backup/lambda/
cp infra/test-resources/terraform.tfstate* ~/cloudguard-state-backup/test-resources/
```

Run those backup commands from repository root. The backup lives in the Codespace home directory; export it to a secure private location before deleting the Codespace if you still need the state.

## 6. Safe destruction after recording evidence

1. Save screenshots, optional video, successful Lambda response, and CloudWatch evidence.
2. Confirm you are using the correct AWS account/profile/region and the **original state directories**.
3. Review a destroy plan for each stack independently:

```bash
cd /workspaces/aws-cloud-governance-dashboard/infra/test-resources
terraform plan -destroy
```

If the plan includes only intended temporary fixtures:

```bash
terraform destroy
```

Then, separately:

```bash
cd /workspaces/aws-cloud-governance-dashboard/infra/lambda-scanner
terraform plan -destroy
```

If the plan includes only intended Lambda/IAM/log resources:

```bash
terraform destroy
```

4. Verify in AWS Console that the EBS volume, security group, Lambda and intended log group are gone. Inspect any resources that were not Terraform-managed separately.
5. Only **after** cleanup, deactivate/delete temporary Terraform provisioning access keys/user as appropriate.
6. Review AWS Billing and Cost Explorer for residual resources or charges.
7. Keep sensitive state backups private until the cleanup is verified, then dispose of them securely if no longer needed.

**Never use `rm terraform.tfstate` as a substitute for `terraform destroy`.** Never destroy while the demo fixtures are still needed for recording.

## 7. Git and generated files

Ensure repository-root `.gitignore` covers:

```gitignore
**/.terraform/
**/*.tfstate
**/*.tfstate.*
**/*.tfplan
**/*.tfvars
**/lambda_package.zip
**/.venv/
**/__pycache__/
**/*.pyc
**/.env
**/.env.*
**/snapshot.json
```

Use `git status`, `git diff --cached --name-only`, and `git check-ignore` before committing. A `.gitignore` rule does **not** remove an artifact already present in Git history. Never commit state, provider binaries, access keys, or deployment ZIPs. Avoid force pushing a shared branch.

## 8. What changes after rebuild?

- Terraform may create new AWS resource IDs and ARNs; old screenshots represent the earlier demo.
- Resource inventory counts and governance score can change.
- Lambda must be tested again after redeployment.
- A saved dashboard snapshot can be stale; request a new scan.
- Codespaces URLs, forwarded ports, AWS identities, and secrets may differ from the old environment.
- Public deployment still requires a separately secured backend; deploying only React is insufficient for live AWS scanning.

## Deleted Terraform IAM user Policy

{
	"Version": "2012-10-17",
	"Statement": [
		{
			"Sid": "AllowLambdaCodeSigningRead",
			"Effect": "Allow",
			"Action": [
				"lambda:GetFunctionCodeSigningConfig"
			],
			"Resource": "arn:aws:lambda:ap-south-1:191228416287:function:cloudguard-governance-scanner"
		},
		{
			"Sid": "CloudGuardLambdaManagement",
			"Effect": "Allow",
			"Action": [
				"lambda:CreateFunction",
				"lambda:GetFunction",
				"lambda:GetFunctionConfiguration",
				"lambda:UpdateFunctionCode",
				"lambda:UpdateFunctionConfiguration",
				"lambda:DeleteFunction",
				"lambda:ListVersionsByFunction",
				"lambda:TagResource",
				"lambda:UntagResource",
				"lambda:ListTags"
			],
			"Resource": "arn:aws:lambda:ap-south-1:191228416287:function:cloudguard-governance-scanner"
		},
		{
			"Sid": "CloudGuardIAMRoleManagement",
			"Effect": "Allow",
			"Action": [
				"iam:CreateRole",
				"iam:GetRole",
				"iam:DeleteRole",
				"iam:TagRole",
				"iam:UntagRole",
				"iam:PutRolePolicy",
				"iam:GetRolePolicy",
				"iam:DeleteRolePolicy",
				"iam:AttachRolePolicy",
				"iam:DetachRolePolicy",
				"iam:ListAttachedRolePolicies",
				"iam:ListRolePolicies",
				"iam:ListInstanceProfilesForRole",
				"iam:PassRole"
			],
			"Resource": "arn:aws:iam::191228416287:role/cloudguard-lambda-execution-role"
		},
		{
			"Sid": "CloudGuardLogGroupManagement",
			"Effect": "Allow",
			"Action": [
				"logs:CreateLogGroup",
				"logs:DescribeLogGroups",
				"logs:PutRetentionPolicy",
				"logs:DeleteLogGroup",
				"logs:ListTagsForResource",
				"logs:TagResource"
			],
			"Resource": "*"
		},
		{
			"Sid": "DescribeTestInfrastructure",
			"Effect": "Allow",
			"Action": [
				"ec2:DescribeVolumes",
				"ec2:DescribeSecurityGroups",
				"ec2:DescribeSecurityGroupRules",
				"ec2:DescribeVpcs",
				"ec2:DescribeSubnets",
				"ec2:DescribeAvailabilityZones",
				"ec2:DescribeTags",
				"ec2:DescribeVpcAttribute",
				"ec2:DescribeNetworkInterfaces"
			],
			"Resource": "*"
		},
		{
			"Sid": "CreateTestInfrastructure",
			"Effect": "Allow",
			"Action": [
				"ec2:CreateVolume",
				"ec2:CreateSecurityGroup"
			],
			"Resource": "*",
			"Condition": {
				"StringEquals": {
					"aws:RequestedRegion": "ap-south-1"
				}
			}
		},
		{
			"Sid": "ManageTaggedTestInfrastructure",
			"Effect": "Allow",
			"Action": [
				"ec2:DeleteVolume",
				"ec2:DeleteSecurityGroup",
				"ec2:AuthorizeSecurityGroupIngress",
				"ec2:RevokeSecurityGroupIngress",
				"ec2:RevokeSecurityGroupEgress"
			],
			"Resource": "*",
			"Condition": {
				"StringEquals": {
					"aws:ResourceTag/Project": "cloudguard-test"
				}
			}
		},
		{
			"Sid": "TagTestInfrastructure",
			"Effect": "Allow",
			"Action": "ec2:CreateTags",
			"Resource": "*",
			"Condition": {
				"StringEquals": {
					"aws:RequestTag/Project": "cloudguard-test"
				}
			}
		}
	]
}