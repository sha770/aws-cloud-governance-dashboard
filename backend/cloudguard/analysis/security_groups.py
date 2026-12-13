from cloudguard.aws.session import get_boto3_session


def analyze_security_groups():
    session = get_boto3_session()
    ec2 = session.client("ec2")

    # Security group ID to name mapping
    group_names = {}

    sg_paginator = ec2.get_paginator("describe_security_groups")

    for page in sg_paginator.paginate():
        for group in page.get("SecurityGroups", []):
            group_names[group["GroupId"]] = group["GroupName"]

    totals = {
        "inbound": 0,
        "outbound": 0,
        "riskyInbound": 0,
        "openToWorld": 0,
        "ssh": 0,
        "rdp": 0
    }

    rules = []

    paginator = ec2.get_paginator(
        "describe_security_group_rules"
    )

    for page in paginator.paginate():
        for rule in page.get("SecurityGroupRules", []):

            outbound = rule.get("IsEgress", False)
            direction = "Outbound" if outbound else "Inbound"

            protocol_code = str(rule.get("IpProtocol", "-1"))

            protocol = {
                "-1": "All",
                "tcp": "TCP",
                "udp": "UDP",
                "icmp": "ICMP",
                "icmpv6": "ICMPv6"
            }.get(protocol_code, protocol_code.upper())

            start = rule.get("FromPort")
            end = rule.get("ToPort")

            if protocol_code == "-1":
                port = "All"
            elif start is None or end is None:
                port = "All"
            elif start == end:
                port = str(start)
            else:
                port = f"{start}-{end}"

            source = (
                rule.get("CidrIpv4")
                or rule.get("CidrIpv6")
                or rule.get("PrefixListId")
                or rule.get("ReferencedGroupInfo", {}).get("GroupId")
                or "Unknown"
            )

            # Internet exposure includes IPv4 and IPv6
            world_open = source in ("0.0.0.0/0", "::/0")

            def covers_port(target):
                if protocol_code not in ("tcp", "-1"):
                    return False

                if protocol_code == "-1":
                    return True

                return (
                    start is not None
                    and end is not None
                    and start <= target <= end
                )

            ssh_exposed = (
                not outbound
                and world_open
                and covers_port(22)
            )

            rdp_exposed = (
                not outbound
                and world_open
                and covers_port(3389)
            )

            # Project-defined risk classification
            if outbound:
                risk = "Low"

            elif ssh_exposed or rdp_exposed:
                risk = "Critical"

            elif world_open and (
                protocol_code == "-1"
                or (
                    start is not None
                    and end is not None
                    and end - start >= 100
                )
                or (
                    protocol_code == "tcp"
                    and start is not None
                    and end is not None
                    and any(
                        start <= p <= end
                        for p in (1433, 3306, 5432, 6379, 27017)
                    )
                )
            ):
                risk = "High"

            elif world_open:
                if protocol_code == "tcp" and port in ("80", "443"):
                    risk = "Low"
                else:
                    risk = "Medium"

            elif (
                protocol_code == "tcp"
                and port in ("22", "3389")
                and source not in ("Unknown",)
                and not source.startswith(("10.", "192.168.", "172."))
                and "/" in source
            ):
                risk = "Medium"

            else:
                risk = "Low"

            if outbound:
                totals["outbound"] += 1
            else:
                totals["inbound"] += 1

                if world_open:
                    totals["openToWorld"] += 1

                if ssh_exposed:
                    totals["ssh"] += 1

                if rdp_exposed:
                    totals["rdp"] += 1

                if risk in ("Critical", "High", "Medium"):
                    totals["riskyInbound"] += 1

            rules.append({
                "id": rule["SecurityGroupRuleId"],
                "groupId": rule["GroupId"],
                "groupName": group_names.get(
                    rule["GroupId"], "Unknown"
                ),
                "direction": direction,
                "protocol": protocol,
                "port": port,
                "source": source,
                "risk": risk
            })

    # Critical rules first
    risk_order = {
        "Critical": 0,
        "High": 1,
        "Medium": 2,
        "Low": 3
    }

    rules.sort(
        key=lambda item: (
            risk_order[item["risk"]],
            item["groupName"],
            item["id"]
        )
    )

    return {
        "totals": totals,
        "rules": rules[:25]
    }