# Zero Trust Architecture (ZTA)

## What is Zero Trust?

Zero Trust is a security model based on the principle of **"never trust, always verify"**. Unlike traditional perimeter-based security (where everything inside the network is trusted), Zero Trust assumes breach at all times and requires continuous verification of every user, device, and network flow — regardless of location.

The concept was coined by John Kindervag at Forrester Research in 2010 and has since been formalised by NIST SP 800-207 and adopted by the US federal government via Executive Order 14028 (2021).

**Core tenets:**
1. Verify explicitly — always authenticate and authorise based on all available data points
2. Use least-privilege access — limit user access with Just-In-Time (JIT) and Just-Enough-Access (JEA)
3. Assume breach — minimise blast radius, segment access, encrypt end-to-end, use analytics to detect anomalies

---

## Why Zero Trust? The Perimeter is Dead

Traditional "castle and moat" security assumes:
- Internal network traffic is safe
- Firewalls protect the perimeter
- VPNs provide secure remote access

These assumptions break down because:
- **Remote work** moved users outside the office permanently
- **Cloud adoption** put workloads outside the corporate network
- **Lateral movement** — once an attacker breaches the perimeter, flat networks enable unrestricted movement (e.g., SolarWinds, Colonial Pipeline breaches)
- **Supply chain attacks** introduce trust through validated third parties
- **Identity-based attacks** (phishing, credential theft) bypass network controls entirely

---

## The Five Pillars of Zero Trust (CISA Model)

### 1. Identity

Every entity must prove its identity before being granted access. Identities are the new perimeter.

**Controls:**
- Multi-Factor Authentication (MFA) for all accounts — phishing-resistant MFA preferred (FIDO2/WebAuthn)
- Identity Provider (IdP): Azure AD, Okta, Ping Identity
- Privileged Identity Management (PIM) — just-in-time privileged access
- Continuous authentication risk signals: device health, geolocation, behaviour analytics
- Federated identity with SAML 2.0 / OIDC for SSO

**Key metrics:**
- MFA coverage: Target 100% of all accounts, including service accounts
- Privileged access review frequency: Minimum quarterly

### 2. Devices

Only trusted, compliant devices should access resources.

**Controls:**
- Mobile Device Management (MDM): Microsoft Intune, Jamf, VMware Workspace ONE
- Endpoint Detection and Response (EDR): CrowdStrike, SentinelOne, Microsoft Defender
- Device compliance policy: OS patch level, disk encryption (BitLocker/FileVault), antimalware active
- Certificate-based device authentication
- No-persistent-admin: Remove local admin rights from standard users

**Zero Trust Device States:**
| State | Access Level |
|---|---|
| Compliant + Managed | Full access to corporate resources |
| Managed, not compliant | Limited access; prompt to remediate |
| Unmanaged (BYOD) | Browser-only / isolated VDI session |
| Unknown / untrusted | Block |

### 3. Networks

Segment networks to limit blast radius. Microsegmentation replaces flat VLAN architecture.

**Controls:**
- **Microsegmentation:** Divide the network into small zones with independent access controls (VMware NSX, Illumio, Zscaler)
- **Software-Defined Perimeter (SDP):** Replace VPN with identity-aware, application-specific tunnels
- **DNS filtering:** Block malicious domains at resolution (Cisco Umbrella, Cloudflare Gateway)
- **Network traffic encryption:** Mutual TLS (mTLS) for service-to-service communication
- **Encrypted DNS:** DNS-over-HTTPS (DoH) or DNS-over-TLS (DoT)

**East-West traffic (internal):**
Zero Trust explicitly controls lateral traffic. Default policy: deny all internal-to-internal traffic unless explicitly permitted.

### 4. Applications and Workloads

Treat every application as internet-facing, regardless of where it's hosted.

**Controls:**
- Continuous authorisation: Re-verify access tokens on each request (short-lived tokens, ≤15 minutes)
- Application-layer proxy (CASB): Inspect cloud app usage and data flows
- Web Application Firewall (WAF): Protect web-facing apps from OWASP Top 10
- Container security: Image scanning, runtime security (Falco, Aqua Security)
- Secrets management: Vault (HashiCorp), AWS Secrets Manager — no hardcoded credentials

### 5. Data

Data is the ultimate asset to protect. Zero Trust requires knowing where data is and controlling access at the data level.

**Controls:**
- Data classification: Automatic classification using Microsoft Purview, Varonis
- Data Loss Prevention (DLP): Block unauthorised transfer of classified data
- Rights Management / IRM: Encrypt documents with access policies that travel with the file
- Database Activity Monitoring (DAM): Alert on unusual query patterns
- Backup encryption: Immutable, encrypted backups

---

## Zero Trust Maturity Model (CISA)

| Stage | Description |
|---|---|
| Traditional | Implicit trust within network; manual configurations |
| Initial | Some Zero Trust attributes; limited automation |
| Advanced | Mostly automated; cross-pillar integration |
| Optimal | Fully automated; dynamic policies; full integration across all pillars |

Most organisations are at the "Initial" stage. The target for regulated industries is "Advanced".

---

## Implementation Roadmap

### Phase 1 — Identity Foundation (Months 1-3)
- Deploy MFA organisation-wide (start with privileged accounts)
- Centralise identity management with an IdP
- Implement Conditional Access policies
- Audit and remove unused accounts and privileges

### Phase 2 — Device Trust (Months 3-6)
- Enrol all endpoints in MDM
- Define and enforce device compliance policies
- Deploy EDR on all endpoints
- Remove local admin rights

### Phase 3 — Network Segmentation (Months 6-12)
- Conduct network traffic analysis to understand data flows
- Implement microsegmentation for critical systems (finance, HR, production)
- Replace traditional VPN with Zero Trust Network Access (ZTNA)
- Deploy DNS filtering

### Phase 4 — Application & Data Security (Months 12-18)
- Implement CASB for cloud applications
- Deploy DLP policies
- Encrypt data at rest and in transit for all critical data stores
- Implement secrets management

---

## Zero Trust vs. VPN

| Aspect | Traditional VPN | Zero Trust (ZTNA) |
|---|---|---|
| Trust model | Trusted after authentication | Never trusted; continuous verification |
| Access scope | Full network access | Per-application, least-privilege access |
| Lateral movement | Enabled once inside | Prevented by design |
| User experience | Poor (latency, full tunnel) | Better (split tunnel, app-specific) |
| Scalability | Poor (hub-and-spoke) | Cloud-native, elastic |
| Visibility | Limited | Full application and user telemetry |

---

## Common Zero Trust Misconfigurations

1. **MFA fatigue attacks** — Deploying MFA without push notification limits (implement number matching)
2. **Service account gaps** — Forgetting non-human identities in ZT scope
3. **Over-privileged Conditional Access exceptions** — Creating wide exclusions that undermine ZT
4. **Flat microsegmentation** — Segmenting at VLAN level only, not workload level
5. **Shadow IT blindspot** — Not inventorying SaaS apps used by employees
