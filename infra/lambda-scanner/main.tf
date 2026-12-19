data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "cloudguard_lambda_role" {
  name = "cloudguard-lambda-execution-role"

  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = {
    Project = "cloudguard-test"
  }
}

resource "aws_iam_role_policy_attachment" "basic_execution" {
  role       = aws_iam_role.cloudguard_lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
resource "aws_iam_role_policy" "governance_read" {
  name = "cloudguard-governance-read"
  role = aws_iam_role.cloudguard_lambda_role.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"

        Action = [
          "ec2:DescribeInstances",
          "ec2:DescribeVolumes",
          "ec2:DescribeVpcs",
          "ec2:DescribeSecurityGroups",
          "ec2:DescribeSecurityGroupRules",
          "ec2:DescribeNetworkInterfaces",
          "ec2:DescribeAddresses",
          "elasticloadbalancing:DescribeLoadBalancers",
          "iam:ListRoles",
          "iam:ListAccountAliases",
          "lambda:ListFunctions",
          "s3:ListAllMyBuckets",
          "s3:GetBucketLocation",
          "s3:GetBucketAcl",
          "s3:GetBucketPolicyStatus",
          "s3:GetBucketPublicAccessBlock",
          "s3:GetAccountPublicAccessBlock",
          "cloudwatch:DescribeAlarms"
        ]

        Resource = "*"
      }
    ]
  })
}

resource "aws_lambda_function" "scanner" {
  function_name = "cloudguard-governance-scanner"

  filename = "${path.module}/lambda_package.zip"

  source_code_hash = filebase64sha256(
    "${path.module}/lambda_package.zip"
  )

  role    = aws_iam_role.cloudguard_lambda_role.arn
  handler = "lambda_handler.lambda_handler"
  runtime = "python3.12"

  timeout     = 180
  memory_size = 256

  depends_on = [
    aws_iam_role_policy_attachment.basic_execution,
    aws_iam_role_policy.governance_read
  ]

  tags = {
    Project = "cloudguard-test"
  }
}

resource "aws_cloudwatch_log_group" "scanner_logs" {
  name = "/aws/lambda/cloudguard-governance-scanner"

  retention_in_days = 7

  tags = {
    Project = "cloudguard-test"
  }
}