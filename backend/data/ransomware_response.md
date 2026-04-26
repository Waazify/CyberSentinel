# Ransomware Incident Response Playbook

## Threat Overview

Ransomware is malicious software that encrypts victim data and demands payment (typically cryptocurrency) for the decryption key. Modern ransomware groups operate as Ransomware-as-a-Service (RaaS) enterprises, employing professional negotiators, leak sites, and SLA-driven customer service.

**Attack phases (MITRE ATT&CK):**
1. **Initial Access (TA0001):** Phishing, RDP brute force, VPN exploitation, supply chain compromise
2. **Execution (TA0002):** PowerShell, WMI, malicious macros, living-off-the-land binaries (LOLBins)
3. **Persistence (TA0003):** Registry run keys, scheduled tasks, new admin accounts
4. **Privilege Escalation (TA0004):** Token impersonation, local exploit (PrintNightmare, etc.)
5. **Defence Evasion (TA0005):** Disable AV, clear event logs, obfuscated scripts
6. **Credential Access (TA0006):** Mimikatz, LSASS dumping, credential vaults
7. **Discovery (TA0007):** Network scanning, domain enumeration, backup discovery
8. **Lateral Movement (TA0008):** Pass-the-hash, RDP, WMI, PsExec
9. **Collection (TA0009):** Data exfiltration before encryption (double extortion)
10. **Impact (TA0040):** File encryption, backup deletion, boot sector modification

**Average dwell time before encryption:** 5-14 days (use this window for detection).

---

## Immediate Response — First 4 Hours

### Step 1: Confirm and Scope (0-30 minutes)

**Indicators of active ransomware:**
- Ransom note files: `README.txt`, `DECRYPT.txt`, `HOW_TO_DECRYPT.html`
- Files with unusual extensions: `.locked`, `.encrypted`, `.WNCRY`, `.ryuk`, `.conti`
- Mass file modification events in Windows Event Log (Event ID 4663)
- Spike in CPU/disk I/O across endpoints
- VSS (Volume Shadow Copy) deletion commands: `vssadmin delete shadows /all`

**Scoping questions:**
1. How many systems are affected? (Check EDR dashboard)
2. Is the attack still in progress? (Check process trees)
3. Has data been exfiltrated? (Review network logs for large outbound transfers)
4. Are backups intact and offline? (Critical — check before any recovery)
5. Which business systems are affected? (Finance, production, HR)

### Step 2: Immediate Containment (30-120 minutes)

**Network isolation (do NOT simply turn off systems — preserve forensic evidence):**

```
Priority 1 — Isolate affected systems from the network:
- Physically disconnect network cables
- Disable NIC via Windows Device Manager (preserves RAM for forensics)
- Place in VLAN isolation via network switch/firewall ACL

Priority 2 — Preserve forensic evidence:
- Take memory dump BEFORE shutdown: WinPmem, FTK Imager Lite
- Capture network connections: netstat -ano
- Capture running processes: tasklist /v /fo csv
- Do NOT wipe or reimage without forensic copy

Priority 3 — Block lateral movement:
- Disable compromised accounts (do not delete — preserve audit trail)
- Reset KRBTGT account password TWICE (24 hours apart) if domain compromise suspected
- Block C2 indicators at firewall/DNS level
```

**Do NOT:**
- Pay the ransom without legal/executive sign-off
- Reboot encrypted systems (may destroy decryption key in memory)
- Delete ransom notes or modified files (needed for identification)
- Use email or compromised systems for IR communications (attackers may be listening)

### Step 3: Activate Incident Response Team (60-120 minutes)

**Notify:**
- CISO / Information Security Manager
- Legal counsel (attorney-client privilege for IR documentation)
- Executive leadership
- IT Operations and System Owners

**Engage external resources if needed:**
- Incident response retainer (CrowdStrike Services, Mandiant, Secureworks)
- Cyber insurance carrier (notification SLA: typically 72 hours)
- Law enforcement: FBI IC3, CISA (US); NCSC (UK); ENISA (EU)

---

## Eradication and Recovery

### Ransomware Identification

Before attempting recovery, identify the ransomware family:
- Upload ransom note + encrypted file sample to **ID Ransomware** (id-ransomware.malwarehunterteam.com)
- Check **No More Ransom** (nomoreransom.org) for free decryption tools
- Some families (Gandcrab, Shade, Fonix) have published decryption keys

### Recovery Decision Tree

```
Is backup available and verified clean?
├── YES → Restore from backup
│         └── Verify backup was not also encrypted
│             └── Test restoration before declaring recovery
└── NO  → Is free decryptor available (No More Ransom)?
          ├── YES → Apply decryptor on isolated copy first
          └── NO  → Evaluate ransom payment
                    └── Consult legal, cyber insurance, and law enforcement
                        └── Note: Payment does not guarantee decryption
                            and may violate sanctions regulations
```

### Backup Recovery Procedure

1. **Verify backup integrity** — Do not restore from a potentially compromised backup
2. **Restore to isolated network** — Do not reconnect to production until security validated
3. **Scan restored systems** — Run full AV/EDR scan on restored image before production
4. **Validate data integrity** — Spot-check critical files and business applications
5. **Staged reconnection** — Reconnect systems in priority order with monitoring

### Post-Eradication Hardening (Before Reconnection)

- Reset ALL passwords (especially service accounts, domain admin)
- Patch the initial access vulnerability
- Enable MFA on all remote access (RDP, VPN, email)
- Rebuild affected systems from golden images where possible
- Review and remove persistence mechanisms: scheduled tasks, startup items, new accounts

---

## Reporting and Legal Obligations

| Regulation | Notification Requirement | Deadline |
|---|---|---|
| GDPR (EU) | Supervisory authority if personal data affected | 72 hours from discovery |
| HIPAA (US) | HHS OCR; individuals if >500 records | 60 days from discovery |
| SEC (US public companies) | Material cybersecurity incidents | 4 business days |
| NIS2 (EU critical infrastructure) | CSIRT / national authority | 24 hours (early warning) |
| PCI-DSS | Card brands and acquiring bank | Immediately upon suspicion |

---

## Top Ransomware Groups (2023-2024)

| Group | RaaS Model | Notable Victims | TTPs |
|---|---|---|---|
| LockBit 3.0 | Yes | Boeing, ICBC, Royal Mail | AnyDesk, Cobalt Strike, Rclone |
| ALPHV/BlackCat | Yes | MGM Resorts, Caesars | Rust-based, triple extortion |
| Cl0p | No | MOVEit mass exploitation | Zero-day supply chain focus |
| Akira | Yes | Cisco, universities | Targeting Cisco VPN, ESXi |
| Play | No | Dallas, Oakland | AD exploitation, Cobalt Strike |

---

## Prevention Checklist

- [ ] Immutable, offline backups tested within last 30 days
- [ ] EDR deployed on 100% of endpoints
- [ ] RDP disabled externally (or protected by MFA + geo-restriction)
- [ ] Email gateway with sandbox detonation
- [ ] Patch management: Critical CVEs patched within 24 hours
- [ ] Network segmentation limiting lateral movement
- [ ] Disable PowerShell for standard users
- [ ] Disable WSH (Windows Script Host) where not required
- [ ] Audit privileged accounts quarterly
- [ ] Tabletop ransomware exercise conducted annually
