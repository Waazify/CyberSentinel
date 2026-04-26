# NIST Cybersecurity Framework (CSF) 2.0

## Overview

The NIST Cybersecurity Framework (CSF), developed by the National Institute of Standards and Technology, provides a voluntary framework for managing cybersecurity risk. Version 2.0 (2024) expanded the original five functions to six with the addition of **Govern**, reflecting the critical importance of organisational governance in cybersecurity.

CSF 2.0 is designed to be used alongside other risk management frameworks (ISO 27001, COBIT, CIS Controls) and is applicable to organisations of all sizes and sectors.

---

## The Six Core Functions

### 1. GOVERN (GV) — New in CSF 2.0

**Purpose:** Establishes and monitors cybersecurity risk management strategy, expectations, and policy at the organisational level.

**Key subcategories:**
- **GV.OC (Organisational Context):** Understand the organisation's mission, stakeholder expectations, dependencies, and legal requirements
- **GV.RM (Risk Management Strategy):** Establish and communicate risk tolerance, appetite, and prioritisation
- **GV.RR (Roles and Responsibilities):** Define cybersecurity roles, accountabilities, and authority
- **GV.PO (Policy):** Establish and communicate cybersecurity policies derived from organisational strategy
- **GV.OV (Oversight):** Conduct regular reviews of cybersecurity results and strategy effectiveness
- **GV.SC (Supply Chain Risk Management):** Establish processes for managing supply chain cybersecurity risks

**Why it matters:** Without governance, security programmes lack direction, accountability, and resource allocation. Many breaches trace back to failures in governance — unclear ownership, undefined risk tolerance, and inconsistent policy enforcement.

---

### 2. IDENTIFY (ID)

**Purpose:** Understand the organisation's cybersecurity risk to systems, assets, data, and capabilities. You cannot protect what you don't know you have.

**Key subcategories:**
- **ID.AM (Asset Management):** Inventory physical and software assets, data flows, and external systems
- **ID.RA (Risk Assessment):** Identify threats, vulnerabilities, likelihood, and potential impact
- **ID.IM (Improvement):** Continuous improvement processes based on lessons learned and risk assessments

**Practical implementation:**
- Maintain a Configuration Management Database (CMDB) for all assets
- Conduct annual risk assessments using threat modelling (STRIDE, PASTA)
- Map data flows — know where PII, financial data, and intellectual property reside
- Classify data assets: Public, Internal, Confidential, Restricted
- Track third-party and supply chain risks in a vendor register

---

### 3. PROTECT (PR)

**Purpose:** Implement appropriate safeguards to ensure delivery of critical services. This is the preventive layer of the framework.

**Key subcategories:**
- **PR.AA (Identity Management and Access Control):** Manage identities and access based on least privilege
- **PR.AT (Awareness and Training):** Conduct cybersecurity awareness training for all staff
- **PR.DS (Data Security):** Protect data at rest and in transit; implement data loss prevention
- **PR.PS (Platform Security):** Harden operating systems, networks, and applications
- **PR.IR (Technology Infrastructure Resilience):** Implement redundancy, backup, and recovery capabilities

**CIS Controls mapped to PROTECT:**
- CIS Control 3: Data Protection
- CIS Control 4: Secure Configuration
- CIS Control 5: Account Management
- CIS Control 6: Access Control Management
- CIS Control 14: Security Awareness and Skills Training

---

### 4. DETECT (DE)

**Purpose:** Implement activities to identify the occurrence of a cybersecurity event in a timely manner. Early detection limits damage.

**Key subcategories:**
- **DE.CM (Continuous Monitoring):** Monitor assets, network traffic, personnel activity, and external threats
- **DE.AE (Adverse Event Analysis):** Analyse events to understand them and determine their impact

**Detection technologies:**
| Technology | What it detects |
|---|---|
| SIEM (Splunk, Elastic, Sentinel) | Correlated events, anomalies, compliance violations |
| EDR (CrowdStrike, SentinelOne) | Endpoint threats, malware, lateral movement |
| NDR (Darktrace, Vectra) | Network anomalies, C2 traffic, beaconing |
| UEBA | User behaviour anomalies, insider threats |
| Honeypots | Probing, reconnaissance, lateral movement |

**Key metrics:**
- Mean Time to Detect (MTTD): Target < 24 hours
- Alert-to-incident ratio: Track false positive rate
- Log coverage: Percentage of assets sending logs to SIEM

---

### 5. RESPOND (RS)

**Purpose:** Take action regarding a detected cybersecurity incident. Speed and accuracy of response directly limits business impact.

**Key subcategories:**
- **RS.MA (Incident Management):** Establish and execute incident response plans
- **RS.AN (Incident Analysis):** Investigate incidents to understand scope, root cause, and impact
- **RS.CO (Incident Response Reporting and Communication):** Coordinate with internal and external stakeholders
- **RS.MI (Incident Mitigation):** Contain and mitigate incidents to prevent escalation

**Incident Response Phases:**
1. Preparation — IR plan, playbooks, tools, training
2. Detection & Analysis — Confirm, scope, and classify the incident
3. Containment — Short-term (isolate system) and long-term (patch vulnerability)
4. Eradication — Remove malware, close entry points, remediate root cause
5. Recovery — Restore systems, verify integrity, monitor for recurrence
6. Lessons Learned — Post-incident review within 14 days

---

### 6. RECOVER (RC)

**Purpose:** Maintain resilience and restore capabilities impaired by a cybersecurity incident. Business continuity is the goal.

**Key subcategories:**
- **RC.RP (Incident Recovery Plan Execution):** Execute recovery plans with backups, failover, and restoration
- **RC.CO (Incident Recovery Communication):** Coordinate restoration activities and manage reputation

**Recovery metrics:**
- Recovery Time Objective (RTO): Maximum acceptable downtime
- Recovery Point Objective (RPO): Maximum acceptable data loss window
- Mean Time to Recover (MTTR): Average time from incident declaration to full recovery

**Backup strategy (3-2-1 rule):**
- **3** copies of data
- **2** different storage media types
- **1** copy offsite (geographically separated or cloud)
- **+1** immutable copy (backup that cannot be modified or deleted — critical for ransomware resilience)

---

## Implementation Tiers

| Tier | Name | Description |
|---|---|---|
| 1 | Partial | Risk management is ad hoc, informal, and reactive |
| 2 | Risk Informed | Risk management is approved but not organisation-wide |
| 3 | Repeatable | Formal policies exist and are consistently applied |
| 4 | Adaptive | Organisation adapts based on lessons learned and threat intelligence |

Most regulated organisations target Tier 3 as a minimum. Critical infrastructure targets Tier 4.

---

## CSF 2.0 and Regulatory Mapping

| Regulation | CSF Alignment |
|---|---|
| GDPR Article 32 | PR.DS, DE.CM, RS.CO |
| PCI-DSS 4.0 | PR.AA, PR.DS, DE.CM, RS.MA |
| HIPAA Security Rule | ID.AM, PR.DS, DE.CM, RS.AN |
| SOC 2 Type II | All six functions |
| ISO 27001:2022 | Full alignment — CSF can serve as ISO 27001 risk treatment |
| NIS2 Directive (EU) | GV, ID, PR, DE, RS, RC |
