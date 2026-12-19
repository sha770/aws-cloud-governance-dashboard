# Find the existing default VPC
data "aws_vpc" "default" {
  default = true
}

# Find an available Availability Zone
data "aws_availability_zones" "available" {
  state = "available"
}

# Test 1: Unattached EBS Volume
resource "aws_ebs_volume" "cloudguard_test" {
  availability_zone = data.aws_availability_zones.available.names[0]

  size = 1
  type = "gp3"

  tags = {
    Name    = "cloudguard-test-ebs"
    Project = "cloudguard-test"
  }
}

# Test 2: Unused Security Group
resource "aws_security_group" "cloudguard_test" {
  name_prefix = "cloudguard-test-sg-"
  description = "Temporary CloudGuard governance testing"
  vpc_id      = data.aws_vpc.default.id

  tags = {
    Name    = "cloudguard-test-sg"
    Project = "cloudguard-test"
  }
}

# Test 3: SSH exposure rule
resource "aws_security_group_rule" "test_ssh" {
  type              = "ingress"
  security_group_id = aws_security_group.cloudguard_test.id

  protocol    = "tcp"
  from_port   = 22
  to_port     = 22
  cidr_blocks = ["0.0.0.0/0"]

  description = "Temporary CloudGuard SSH exposure test"
}