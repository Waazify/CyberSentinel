# Cloud Security Best Practices

## The Shared Responsibility Model

The most important concept in cloud security is understanding that security is a **shared responsibility** between the cloud provider and the customer. Misunderstanding this boundary is the root cause of the majority of cloud security incidents.

```
                    ON-PREMISES    IAAS         PAAS         SAAS
Applications        Customer       Customer     Provider     Provider
Data                Customer       Customer     Shared       Shared
Runtime             Customer       Customer     Provider     Provider
Middleware          Customer       Customer     Provider     Provider
OS                  Customer       Customer     Provider     Provider
Virtualisation      Customer       Provider     Provider     Provider
Servers             Customer       Provider     Provider     Provider
Storage             Customer       Provider     Provider     Provider
Networking          Customer       Provider     Provider     Provider
```

**Key rule:** The cloud provider secures the cloud; you secure what's **in** the cloud. No cloud provider will protect your misconfigured S3 bucket, over-privileged IAM role, or exposed API key — those are your responsibility.

---

## Top Cloud Security Risks (2024)

Based on the Cloud Security Alliance (CSA) Top Threats:

1. **Misconfiguration and Inadequate Change Control** — #1 cause of cloud breaches. Public S3 buckets, unrestricted security groups, exposed storage accounts.
2. **Inadequate Identity and Access Management** — Over-privileged IAM roles, no MFA on root/admin accounts, long-lived access keys.
3. **Insecure Interfaces and APIs** — Unauthenticated API endpoints, default credentials on management consoles.
4. **Supply Chain Vulnerabilities** — Compromised container base images, third-party SaaS integrations.
5. **Account Hijacking** — Phishing for cloud console credentials, API key theft from source code repositories.
6. **Insufficient Visibility** — Missing cloud-native logging (CloudTrail, Azure Monitor, GCP Audit Logs).
7. **Data Exfiltration** — Misconfigured VPC endpoints, unencrypted data transfer.

---

## Identity and Access Management (IAM) Security

### Principle of Least Privilege

Every IAM principal (user, role, service account) should have **only** the permissions required for their specific function, and nothing more.

**AWS IAM hardening:**
```json
{
  "Bad practice - wildcard permissions": {
    "Effect": "Allow",
    "Action": "*",
    "Resource": "*"
  },
  "Good practice - scoped permissions": {
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::my-specific-bucket/*"
  }
}
```

**IAM security checklist:**
- [ ] Root account has MFA enabled and is not used for daily operations
- [ ] No long-lived access keys for human users (use IAM Identity Center / SSO)
- [ ] Access key rotation schedule: 90 days maximum
- [ ] Service-to-service: Use IAM roles, not hardcoded credentials
- [ ] Quarterly access review: Remove unused users, roles, and permissions
- [ ] Enable IAM Access Analyzer: Flags overly permissive policies and external access
- [ ] Use permission boundaries to limit maximum permissions of delegated admins

### Service Account / Workload Identity Best Practices

| Cloud | Recommended Approach |
|---|---|
| AWS | IAM Roles for EC2, ECS task roles, Lambda execution roles |
| Azure | Managed Identities (system-assigned or user-assigned) |
| GCP | Workload Identity Federation for k8s; Service Account keys as last resort |

**Never store cloud credentials in:**
- Source code or repositories (use secret scanning tools)
- Environment variables in containers without a secrets store
- Hardcoded in configuration files

---

## Storage Security

### AWS S3 Best Practices

```
Bucket Policy — Deny public access:
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Principal": "*",
    "Action": "s3:*",
    "Resource": ["arn:aws:s3:::bucket-name", "arn:aws:s3:::bucket-name/*"],
    "Condition": {"Bool": {"aws:SecureTransport": "false"}}
  }]
}
```

**Mandatory controls:**
- Enable S3 Block Public Access at the account level
- Enable default encryption (SSE-S3 minimum; SSE-KMS for sensitive data)
- Enable S3 Versioning + MFA Delete for critical buckets
- Enable S3 Server Access Logging
- Use S3 Object Lock for compliance (WORM — Write Once Read Many)
- Review bucket policies with AWS IAM Access Analyzer

### Data Encryption

| Layer | Control |
|---|---|
| Data at rest | AES-256 via CSP-managed keys (SSE-S3, Azure SSE, CMEK) |
| Customer-managed keys | AWS KMS, Azure Key Vault, GCP Cloud KMS |
| Data in transit | TLS 1.2+ enforced; disable TLS 1.0/1.1 |
| Database | RDS encryption, Azure SQL Transparent Data Encryption |
| Secrets | AWS Secrets Manager, Azure Key Vault, GCP Secret Manager |

---

## Network Security

### VPC / Virtual Network Design

**Recommended multi-tier architecture:**
```
Internet Gateway
       |
Public Subnet (DMZ)
  - Load Balancers
  - NAT Gateway
  - Bastion Host (if needed)
       |
Private Subnet (Application Tier)
  - EC2 / App Servers
  - ECS / EKS Pods
       |
Private Subnet (Data Tier)
  - RDS / ElastiCache
  - Isolated from internet
```

**Security Group rules:**
- Default deny all inbound; allow only required ports from specific CIDRs
- No security group rules with `0.0.0.0/0` (any) for inbound SSH (22) or RDP (3389)
- Use security group references (not CIDR blocks) for inter-service communication
- Separate security groups per function (web, app, database, management)

### Cloud-Native Network Controls

| Control | AWS | Azure | GCP |
|---|---|---|---|
| Firewall | Security Groups + NACLs | NSG + Azure Firewall | VPC Firewall Rules |
| WAF | AWS WAF | Azure WAF | Cloud Armor |
| DDoS | AWS Shield | Azure DDoS Protection | Cloud Armor |
| Private connectivity | VPC Endpoints | Private Endpoints | Private Service Connect |
| DNS filtering | Route53 Resolver DNS Firewall | Azure Firewall DNS | Cloud DNS Policies |

---

## Cloud Security Posture Management (CSPM)

CSPM tools continuously scan cloud environments for misconfigurations, compliance violations, and security risks.

**Native CSPM tools:**
- AWS: Security Hub + Config + Trusted Advisor
- Azure: Microsoft Defender for Cloud (formerly Azure Security Centre)
- GCP: Security Command Centre

**Third-party CSPM:**
- Wiz, Prisma Cloud, Lacework, Orca Security

**Key CSPM checks:**
- [ ] No unrestricted inbound access (0.0.0.0/0 on sensitive ports)
- [ ] MFA on all IAM users
- [ ] CloudTrail / Audit Logs enabled in all regions
- [ ] No publicly accessible databases
- [ ] KMS key rotation enabled
- [ ] No public S3 buckets / storage blobs
- [ ] VPC Flow Logs enabled
- [ ] GuardDuty / Azure Defender / GCP SCC threat detection enabled

---

## Container and Kubernetes Security

### Image Security
- Scan images with Trivy, Snyk, or AWS ECR scanning before deployment
- Use minimal base images: distroless, Alpine Linux
- Never run containers as root — use `USER` directive in Dockerfile
- Use read-only root filesystems: `readOnlyRootFilesystem: true`
- Pin image versions — avoid `latest` tag in production

### Kubernetes Hardening (CIS Benchmark)
```yaml
# Pod Security Standards — Restricted profile
apiVersion: v1
kind: Pod
spec:
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    securityContext:
      allowPrivilegeEscalation: false
      capabilities:
        drop: ["ALL"]
      readOnlyRootFilesystem: true
```

**Kubernetes security checklist:**
- [ ] Enable RBAC (Role-Based Access Control)
- [ ] Apply Network Policies (deny all by default)
- [ ] Scan container images in CI/CD pipeline
- [ ] Use Secrets encrypted at rest (KMS integration)
- [ ] Enable audit logging for kube-apiserver
- [ ] Use Pod Security Admission / Standards
- [ ] No hostPID, hostIPC, or hostNetwork without justification
- [ ] Use dedicated namespaces and service accounts per workload

---

## Logging and Monitoring

**Mandatory cloud logs to enable:**

| Cloud | Service | What it captures |
|---|---|---|
| AWS | CloudTrail | All API calls (management plane) |
| AWS | VPC Flow Logs | Network traffic accept/reject |
| AWS | GuardDuty | Threat detection (ML-based) |
| AWS | S3 Server Access Logs | Object-level data access |
| Azure | Azure Activity Log | Management plane operations |
| Azure | Azure AD Sign-In Logs | Authentication events |
| Azure | Microsoft Defender for Cloud | Security findings |
| GCP | Cloud Audit Logs | Admin activity, data access |
| GCP | VPC Flow Logs | Network telemetry |

**Alert on immediately:**
- Root account login (AWS) / Global Admin login (Azure)
- Failed login attempts exceeding threshold
- IAM permission changes (new admin policies, role assumption)
- Security group rule adding 0.0.0.0/0
- CloudTrail / Audit Log disabled
- S3 bucket made public
- New access key created
