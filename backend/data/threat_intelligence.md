# Cyber Threat Intelligence (CTI)

## What is Cyber Threat Intelligence?

Cyber Threat Intelligence (CTI) is the process of collecting, analysing, and applying information about existing and emerging threats to help organisations make informed security decisions. CTI transforms raw data into actionable knowledge that drives proactive security operations.

**Intelligence vs. Information:**
- **Data:** Raw log entries, IP addresses, file hashes
- **Information:** Organised data — "This IP made 500 failed SSH attempts"
- **Intelligence:** Contextualised information with attribution and recommended action — "This IP belongs to Fancy Bear (APT28), which has been targeting defence contractors using password spraying. Recommend blocking at firewall and reviewing related authentication logs."

---

## CTI Taxonomy

### By Timeliness and Audience

| Type | Timeframe | Audience | Focus |
|---|---|---|---|
| **Strategic** | Months-Years | CISO, Board | Nation-state campaigns, geopolitical risk, industry targeting trends |
| **Operational** | Weeks-Months | Security Managers | Threat actor campaigns, attack patterns, TTP shifts |
| **Tactical** | Days-Weeks | SOC Team | Malware families, attack infrastructure, campaign indicators |
| **Technical** | Real-time | SIEM/EDR | IOCs: IP, domain, hash, URL, email addresses |

### Indicators of Compromise (IOCs)

IOCs are forensic artefacts that indicate a system may have been compromised.

**File-based IOCs:**
- MD5/SHA-1/SHA-256 hashes of malware samples
- File names and paths used by specific malware families
- Registry keys created by malware for persistence
- Mutexes that prevent multiple malware instances

**Network-based IOCs:**
- C2 server IP addresses and domains
- URLs used for payload delivery
- User-agent strings used by malware
- SSL/TLS certificate fingerprints (JA3 hashes)
- DNS query patterns (DGA — Domain Generation Algorithms)

**Behavioural IOCs (TTPs):**
- Execution from `%TEMP%` or `C:\ProgramData\`
- PowerShell with `-EncodedCommand` or `-WindowStyle Hidden`
- LSASS memory access for credential dumping
- Scheduled tasks created with random names
- Base64-encoded payloads in registry run keys

---

## MITRE ATT&CK Framework

MITRE ATT&CK is a globally accessible knowledge base of adversary tactics and techniques based on real-world observations. It is the de-facto standard for threat intelligence communication.

**Enterprise ATT&CK Tactics (14 Tactics):**

| ID | Tactic | Description |
|---|---|---|
| TA0043 | Reconnaissance | Gather information before attack |
| TA0042 | Resource Development | Establish resources to support operations |
| TA0001 | Initial Access | Gain foothold in target network |
| TA0002 | Execution | Run malicious code |
| TA0003 | Persistence | Maintain foothold across reboots |
| TA0004 | Privilege Escalation | Gain higher-level permissions |
| TA0005 | Defence Evasion | Avoid detection |
| TA0006 | Credential Access | Steal credentials |
| TA0007 | Discovery | Enumerate the environment |
| TA0008 | Lateral Movement | Move through the environment |
| TA0009 | Collection | Gather data of interest |
| TA0011 | Command and Control | Communicate with compromised systems |
| TA0010 | Exfiltration | Steal data |
| TA0040 | Impact | Manipulate, interrupt, or destroy systems |

**Using ATT&CK for defence:**
1. **Threat modelling:** Map known threats against your industry to ATT&CK techniques
2. **Detection coverage:** Map your SIEM/EDR detections to ATT&CK techniques to identify gaps
3. **Red team exercises:** Use ATT&CK to scope adversary simulation coverage
4. **Intelligence sharing:** Communicate IOCs and TTPs using ATT&CK technique IDs

---

## Major Threat Actor Categories

### Nation-State APT Groups

| Group | Alias | Sponsor | Primary Targets |
|---|---|---|---|
| APT28 | Fancy Bear | Russia (GRU) | Governments, defence, elections |
| APT29 | Cozy Bear / Midnight Blizzard | Russia (SVR) | Governments, think tanks, tech companies |
| APT41 | Winnti | China (MSS) | Healthcare, telecom, gaming, IP theft |
| Lazarus Group | Hidden Cobra | North Korea (RGB) | Finance, cryptocurrency, defence |
| APT34 | OilRig | Iran (MOIS) | Oil & gas, finance, Middle East govts |
| Volt Typhoon | Bronze Silhouette | China (PLA) | US critical infrastructure (pre-positioning) |

**APT28 signature TTPs:**
- Initial access via spear phishing (CVE-2023-23397 Outlook zero-day)
- Credential theft using X-Agent / Sofacy malware
- Living-off-the-land: PowerShell, WMI, Scheduled Tasks
- Data exfiltration via encrypted channels to compromised infrastructure

### Ransomware-as-a-Service (RaaS) Operators

Top active groups as of 2024:
- **LockBit 3.0** — Largest RaaS operation; "bug bounty" for LockBit itself
- **ALPHV/BlackCat** — Rust-based ransomware; triple extortion (encryption + leak + DDoS)
- **Akira** — Emerged 2023; targets Cisco VPN vulnerabilities, VMware ESXi
- **Play** — Active in US municipalities, legal, and healthcare sectors
- **Cl0p** — Specialises in exploiting zero-day vulnerabilities in file transfer software (MOVEit, GoAnywhere)

---

## Threat Intelligence Platforms and Feeds

### Open Source (Free)

| Platform | Type | URL / Access |
|---|---|---|
| MITRE ATT&CK | Framework + TTP database | attack.mitre.org |
| VirusTotal | File/URL/IP reputation | virustotal.com |
| Shodan | Internet-facing asset discovery | shodan.io |
| AbuseIPDB | IP reputation | abuseipdb.com |
| URLhaus | Malicious URL feed | urlhaus.abuse.ch |
| ThreatFox | IOC sharing | threatfox.abuse.ch |
| AlienVault OTX | Community threat intel | otx.alienvault.com |
| CISA Known Exploited Vulnerabilities | Exploited CVE list | cisa.gov/known-exploited-vulnerabilities-catalog |

### Commercial

- **Recorded Future** — Real-time threat intelligence with dark web monitoring
- **CrowdStrike Intelligence** — APT tracking, malware analysis, adversary profiles
- **Mandiant Advantage** — Incident response intelligence, breach analytics
- **Palo Alto Unit 42** — Threat research and attack campaign tracking

---

## CTI Integration into Security Operations

### STIX/TAXII for Intelligence Sharing

**STIX (Structured Threat Information eXpression):** JSON-based format for representing threat intelligence objects (IOCs, TTPs, threat actors, malware).

**TAXII (Trusted Automated eXchange of Intelligence Information):** Protocol for automated CTI sharing between organisations.

```json
{
  "type": "indicator",
  "id": "indicator--8e2e2d2b-17d4-4cbf-938f-98129e0a5f34",
  "name": "Malicious URL — Emotet C2",
  "pattern": "[url:value = 'http://malicious-c2.example.com/payload']",
  "valid_from": "2024-01-15T12:00:00Z",
  "labels": ["malicious-activity"],
  "kill_chain_phases": [{"kill_chain_name": "mitre-attack", "phase_name": "command-and-control"}]
}
```

### Intelligence-Driven Defence Cycle

1. **Direction:** Define intelligence requirements based on assets and threat landscape
2. **Collection:** Gather data from internal telemetry, open sources, commercial feeds
3. **Processing:** Normalise, deduplicate, and enrich raw indicators
4. **Analysis:** Apply context, attribution, and relevance assessment
5. **Dissemination:** Deliver intelligence to consumers (SIEM rules, firewall blocks, analyst briefs)
6. **Feedback:** Assess utility and refine requirements

### Automating IOC Response with SOAR

Security Orchestration, Automation and Response (SOAR) platforms (Splunk SOAR, Palo Alto XSOAR, Microsoft Sentinel Playbooks) can automate:
- Auto-block malicious IPs at firewall when new IOC ingested
- Auto-quarantine endpoint when hash matches known malware
- Auto-disable user account when credential compromise indicator received
- Auto-enrich alerts with VirusTotal, Shodan, WHOIS data
- Auto-notify asset owners when their infrastructure appears in threat intel feed

---

## Diamond Model of Intrusion Analysis

A framework for understanding intrusions through four key features:

```
         Adversary
        /          \
       /            \
Infrastructure ---- Capability
       \            /
        \          /
          Victim
```

- **Adversary:** Threat actor (nation-state, criminal, hacktivist, insider)
- **Capability:** Malware, tools, TTPs used
- **Infrastructure:** IP addresses, domains, C2 servers used
- **Victim:** Target organisation, person, or system

Pivoting between Diamond Model nodes helps analysts understand attack infrastructure, track campaigns, and attribute activity.
