# Incident Response Framework and Playbooks

## What is an Incident?

A security incident is any event that actually or potentially jeopardises the confidentiality, integrity, or availability of information or systems, or constitutes a violation of security policies or procedures.

**Incident vs. Event:**
- **Security Event:** Any observable occurrence in a system (a login, a file access, a network connection)
- **Security Alert:** An event that triggers a notification based on defined rules
- **Security Incident:** A confirmed or suspected violation requiring a formal response

**Incident Classification:**
| Category | Examples |
|---|---|
| Data Breach | Unauthorised exfiltration of PII, financial, or confidential data |
| Malware Infection | Ransomware, worm, Trojan, spyware on company systems |
| Denial of Service | DDoS attacks against public-facing services |
| Insider Threat | Employee data theft, sabotage, unauthorised access |
| Account Compromise | Credential theft, account takeover, BEC |
| Physical Security | Theft of hardware, tailgating, unauthorised physical access |
| Supply Chain | Compromise of third-party software, hardware, or service provider |

---

## Incident Severity Levels

| Severity | Criteria | Response SLA | Example |
|---|---|---|---|
| P1 — Critical | Active attack in progress; business-critical systems offline; confirmed data breach | Respond immediately; escalate to CISO within 15 min | Active ransomware; data exfiltration detected |
| P2 — High | Significant impact to systems or data; active threat actor in environment | Respond within 1 hour; brief CISO within 2 hours | Malware on 10+ endpoints; compromised admin account |
| P3 — Medium | Limited impact; threat contained but requires investigation | Respond within 4 hours | Single endpoint malware; phishing attempt clicked |
| P4 — Low | Minimal impact; no evidence of successful compromise | Respond within 24 hours | Phishing email received but not clicked; policy violation |

---

## The SANS Incident Response Process (6 Phases)

### Phase 1: Preparation

The foundation of effective incident response. Build the capability before you need it.

**Deliverables:**
- **Incident Response Plan (IRP):** High-level document covering authority, scope, communication protocols
- **Incident Response Playbooks:** Step-by-step procedures per incident type (ransomware, phishing, DDoS, data breach)
- **Contact matrix:** Internal (CISO, Legal, IT, PR) and external (IR retainer, cyber insurance, law enforcement)
- **Tooling:** EDR, SIEM, forensic workstation, IR jump bag (USB tools, clean OS images)
- **Tabletop exercises:** Quarterly simulations of realistic attack scenarios

**IR team roles:**
- **Incident Commander:** Coordinates overall response; single point of contact
- **Technical Lead:** Directs technical investigation and containment
- **Communications Lead:** Internal and external communications
- **Legal Counsel:** Regulatory notifications, evidence preservation, attorney-client privilege
- **Executive Liaison:** Brief leadership; resource authorisation

---

### Phase 2: Detection and Analysis

**Detection sources:**
- SIEM correlation rules triggering on anomalous events
- EDR alerts on endpoint suspicious activity
- User reports (most common initial detection source for phishing)
- Threat hunting by security analysts
- External notification (law enforcement, third-party researcher, customer)

**Initial analysis checklist:**
```
□ What systems/data are affected?
□ When did the incident begin? (Timeline reconstruction)
□ How was initial access gained? (Entry vector)
□ Is the attack still in progress?
□ What is the scope of lateral movement?
□ Has data been exfiltrated? (Check DLP, proxy, email gateway logs)
□ What is the business impact?
□ Are legal/regulatory notification obligations triggered?
```

**Evidence collection (order of volatility):**
1. CPU registers, cache, running processes (most volatile — capture first)
2. Network connections and routing tables
3. Memory (RAM dump)
4. Temporary file systems
5. Disk images
6. Remote logging and monitoring data
7. Physical configuration (least volatile)

**Key log sources for analysis:**
| System | Log Location | Key Events |
|---|---|---|
| Windows | Event Viewer → Security | 4624 (login), 4625 (failed login), 4648 (explicit creds), 4688 (process creation), 4698 (scheduled task) |
| Windows | Event Viewer → System | 7045 (new service), 104 (log cleared) |
| Linux | /var/log/auth.log | SSH logins, sudo commands |
| Linux | /var/log/syslog | System events |
| Web Server | access.log | HTTP requests, user agents, status codes |
| Firewall | Connection logs | Allow/deny by source IP, destination port |

---

### Phase 3: Containment

**Short-term containment (stop the bleeding):**
- Network isolation of compromised systems
- Disable compromised accounts
- Block C2 IPs/domains at firewall and DNS
- Revoke compromised credentials and tokens

**Long-term containment (while investigation continues):**
- Patch or virtually patch the exploited vulnerability
- Segment affected network zone
- Deploy additional monitoring on adjacent systems
- Move to clean backup communications channel

**Containment considerations:**
- Preserve evidence before containment where possible
- Document all actions taken with timestamps
- Consider business impact — isolating a production server may need executive sign-off
- Have a rollback plan if containment actions cause unintended disruption

---

### Phase 4: Eradication

Remove all threat actor presence from the environment.

**Eradication tasks:**
- Remove malware from all affected systems (via EDR or manual removal)
- Delete persistence mechanisms: scheduled tasks, registry run keys, new service accounts
- Revoke all credentials that may have been exposed
- Patch vulnerabilities exploited during the incident
- Conduct threat hunting across the environment to confirm no further compromise

**Reimaging vs. remediation:**
| Approach | When to use | Considerations |
|---|---|---|
| Full reimage | Ransomware, rootkits, APT dwell time > 2 weeks | Slowest; most thorough; loses all local data if not backed up |
| Targeted removal | Known, simple malware; short dwell time | Faster; risk of remnant infection |
| Rollback to snapshot | Virtualised systems; clean snapshot confirmed | Fast; only valid if snapshot predates compromise |

---

### Phase 5: Recovery

Restore affected systems to normal operation.

**Recovery checklist:**
- [ ] Eradication confirmed by security team
- [ ] Systems rebuilt from known-good images or verified clean
- [ ] Passwords and credentials reset
- [ ] MFA enabled on all restored accounts
- [ ] Backups verified before restoration
- [ ] Systems scanned clean by EDR before reconnection
- [ ] Enhanced monitoring applied to restored systems (30-day period)
- [ ] Business stakeholders confirmed recovery of service

**Validation activities:**
- Penetration test or vulnerability scan on restored systems
- Review restored system against security baseline
- Verify application functionality and data integrity
- Confirm no remnant IOCs in logs

---

### Phase 6: Lessons Learned (Post-Incident Review)

**Conduct within 14 days of incident closure.**

**Post-incident review agenda:**
1. Timeline reconstruction — start to finish
2. Detection: When did we detect? Could we have detected earlier?
3. Response: What went well? What slowed us down?
4. Root cause analysis (5 Whys)
5. Gap identification: Policies, tools, processes, training
6. Action items with owners and deadlines

**Key output: Lessons Learned Report containing:**
- Executive summary
- Incident timeline
- Technical root cause
- Business impact
- What worked well
- Areas for improvement
- Concrete action items (owner, deadline, success criteria)

---

## Sample Playbooks

### Phishing Email — User Reported
1. Analyst receives report via phishing button or email
2. Extract email headers, sender domain, URLs, attachments
3. Analyse in sandbox (Any.run, Joe Sandbox)
4. Search email gateway for other recipients of same campaign
5. If any user clicked: Check EDR for malware execution; check proxy logs for URL visits
6. If credentials entered: Force password reset + MFA revoke immediately
7. Block sender domain, sending IP, and URLs at email gateway and proxy
8. Submit to CISA/Google/Microsoft for takedown

### Compromised Account
1. Alert: Impossible travel, unusual access time, or unfamiliar service login
2. Confirm with user if legitimate (call — do not email, account may be monitored)
3. If compromise confirmed: Disable account, revoke all active sessions and tokens
4. Reset password and re-enrol MFA with verified identity
5. Review account activity: Emails sent, files accessed, changes made (last 90 days)
6. Check for inbox rules, forwarding rules, OAuth app grants
7. Restore any deleted or modified items from backup
8. Notify affected individuals if their data was accessed

---

## Key Regulatory Notification Requirements

| Regulation | Who to notify | Deadline |
|---|---|---|
| GDPR | DPA (supervisory authority); individuals if high risk | 72 hours to DPA; "without undue delay" to individuals |
| HIPAA | HHS OCR; individuals; media if >500 in state | 60 days; annual summary for <500 |
| PCI-DSS | Acquiring bank; card brands | Immediately upon suspicion |
| NIS2 | Competent authority / CSIRT | Early warning: 24h; notification: 72h; final report: 1 month |
| SEC | 8-K filing for material incidents | 4 business days of materiality determination |
