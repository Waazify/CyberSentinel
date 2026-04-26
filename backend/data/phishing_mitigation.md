# Phishing Attack Mitigation

## Types of Phishing Attacks

Phishing remains the #1 initial access vector for cyberattacks, accounting for over 36% of data breaches (Verizon DBIR 2023). Understanding the different forms is essential for effective defence.

### 1. Email Phishing (Generic / Mass)
Bulk emails impersonating trusted brands (Microsoft, PayPal, DHL) sent to millions of addresses. Low sophistication but high volume means a small conversion rate yields thousands of victims.

**Indicators:**
- Generic salutation ("Dear Customer")
- Urgency or threat ("Your account will be suspended in 24 hours")
- Mismatched sender domain (`paypa1.com`, `micros0ft-security.com`)
- Hover-link mismatch (display URL ≠ actual URL)
- Unexpected attachments (.zip, .iso, .html, Office macros)

### 2. Spear Phishing (Targeted)
Personalised attacks targeting specific individuals using OSINT (LinkedIn, company websites, data breaches). Significantly higher success rate than generic phishing.

**Example attack chain:**
```
1. OSINT: Attacker identifies CFO from LinkedIn
2. Reconnaissance: Notes CFO reports to CEO, CFO's email format (j.smith@company.com)
3. Pretext: Creates email appearing to be from CEO (CEO Fraud / BEC)
4. Payload: Requests urgent wire transfer or credentials
```

### 3. Business Email Compromise (BEC)
A sophisticated form of spear phishing where attackers compromise or impersonate executive email accounts to redirect financial transactions. Average loss: $125,000 per incident (FBI IC3).

**BEC variants:**
- **CEO Fraud:** Impersonates executive to instruct finance to transfer funds
- **Vendor Impersonation:** Hijacks invoice process ("Please update our bank details")
- **Account Takeover:** Attacker gains access to real email account, monitors for finance requests, and intercepts

### 4. Vishing (Voice Phishing)
Phishing conducted over telephone. Attackers claim to be IT support, bank fraud teams, or government agencies. Often combined with spoofed caller ID.

**Notable example:** Twilio (2022) — attackers called employees claiming to be IT, directing them to a fake SSO portal. Led to Authy token exposure and Cloudflare attack attempt.

### 5. Smishing (SMS Phishing)
Phishing via SMS, exploiting the perception that SMS is more trustworthy than email. Common lures: parcel delivery notifications, bank alerts, two-factor authentication prompts.

### 6. Adversary-in-the-Middle (AiTM) Phishing
Advanced technique using a reverse proxy (Evilginx2, Modlishka) that sits between victim and legitimate site. Bypasses MFA by capturing session cookies in real time.

**How AiTM works:**
1. Victim visits phishing page (looks identical to Office 365 login)
2. Proxy forwards credentials to real Microsoft in real time
3. Microsoft returns valid session cookie to proxy
4. Proxy captures cookie and forwards to victim (login appears successful)
5. Attacker uses captured cookie — MFA already completed

**Defences against AiTM:**
- FIDO2/WebAuthn phishing-resistant MFA (hardware keys, passkeys)
- Conditional Access: Require compliant device (token binding)
- Monitor for impossible travel (login from UK then US in 30 minutes)

### 7. Quishing (QR Code Phishing)
Phishing via QR codes embedded in emails or physical media. Bypasses email security gateways that scan URLs but not QR code images.

---

## Technical Email Security Controls

### SPF (Sender Policy Framework)
DNS TXT record that specifies which mail servers are authorised to send email for your domain. Helps receiving servers identify spoofed sender addresses.

```
; Example SPF record
v=spf1 include:_spf.google.com include:sendgrid.net ip4:203.0.113.0/24 -all
```

**SPF qualifiers:**
- `+all` — Accept all (dangerous, effectively useless)
- `~all` (softfail) — Accept but mark suspicious (common for transition)
- `-all` (hardfail) — Reject if not in SPF record (recommended)
- `?all` — Neutral (no recommendation)

### DKIM (DomainKeys Identified Mail)
Cryptographic signature on outgoing emails, verified by receivers using the public key in DNS. Proves email content was not tampered with in transit.

```
; DKIM DNS record
selector._domainkey.example.com  TXT  "v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb..."
```

**DKIM signing:** Covers From, Subject, Date, Body, and other selected headers. Signature breaks if these are modified.

### DMARC (Domain-based Message Authentication, Reporting and Conformance)
Policy layer on top of SPF and DKIM that tells receivers what to do with emails that fail authentication.

```
; DMARC DNS record
_dmarc.example.com  TXT  "v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s; rua=mailto:dmarc-reports@example.com; ruf=mailto:forensics@example.com; pct=100"
```

**DMARC policies:**
- `p=none` — Monitor only (collect reports, no enforcement) — start here
- `p=quarantine` — Suspicious emails go to spam folder
- `p=reject` — Reject non-compliant emails outright (end goal)

**Deployment path:** none → quarantine → reject (over 30-90 days, monitoring reports)

### BIMI (Brand Indicators for Message Identification)
DNS record that displays a brand logo in email clients for DMARC p=reject domains. Increases brand recognition and user trust. Requires Verified Mark Certificate (VMC).

### MTA-STS and TLS-RPT
- **MTA-STS:** Forces TLS encryption on incoming SMTP connections; prevents downgrade attacks
- **TLS-RPT:** Reports on TLS failures in email delivery

---

## Secure Email Gateway Configuration

Recommended settings for enterprise SEG (Proofpoint, Mimecast, Microsoft Defender for Office 365):

| Control | Setting |
|---|---|
| SPF check | Fail → quarantine; SoftFail → tag |
| DKIM check | Fail → quarantine |
| DMARC enforcement | Honour policy (reject/quarantine per DMARC record) |
| Attachment sandboxing | Detonate .zip, .iso, .html, Office macros in sandbox |
| URL rewriting | Rewrite all URLs; rescan at click time |
| Impersonation protection | Monitor C-suite, finance names, domain lookalikes |
| External email warning | Banner on all external emails |
| Bulk email threshold | Block BCL ≥ 7 |

---

## User Awareness Training

Technical controls cannot stop 100% of phishing. Human detection is the last line of defence.

**Effective training principles:**
1. **Simulated phishing:** Monthly simulations using a platform (KnowBe4, Cofense, Proofpoint Security Awareness). Don't use as a punitive measure.
2. **Just-in-time training:** Immediate micro-training when user clicks simulated phish
3. **Report, don't delete:** Train users to use "Report Phishing" button (feeds into SOC intelligence)
4. **Reward reporters:** Positive reinforcement for users who report real phishing attempts

**Red flags checklist for users:**
- [ ] Do I know this sender?
- [ ] Was I expecting this email / attachment?
- [ ] Does the sender domain match the company exactly?
- [ ] Is there unusual urgency or threat?
- [ ] Does hovering the link reveal a different URL?
- [ ] Is the email asking for credentials, payment, or sensitive information?

---

## Incident Response for Phishing

1. **User reports phishing** → Analyst confirms it's malicious
2. **Scope:** Did anyone click? Use email gateway + EDR to check
3. **If credentials entered:** Force password reset + MFA token revocation immediately
4. **If malware executed:** Isolate endpoint; initiate full IR process
5. **Retroactive search:** Pull all similar emails from all inboxes (Message Trace / eDiscovery)
6. **Block:** Add sender domain, IP, and URL to blocklist
7. **Report:** Submit phishing indicators to CISA, Google Safe Browsing, abuse@domain
