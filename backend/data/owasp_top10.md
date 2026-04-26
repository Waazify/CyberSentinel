# OWASP Top 10 Web Application Security Risks (2021)

## Overview

The OWASP Top 10 is the de-facto standard for web application security awareness. Published by the Open Web Application Security Project (OWASP), it represents the most critical security risks to web applications. The 2021 edition introduced three new categories and reordered existing ones based on updated industry data.

---

## A01:2021 — Broken Access Control (↑ from #5)

**What it is:** Failures in enforcing restrictions on what authenticated users are allowed to do. Attackers exploit these flaws to access unauthorised functionality or data, such as accessing other users' accounts, modifying access privileges, or viewing sensitive files.

**Common vulnerabilities:**
- Insecure Direct Object References (IDOR): Accessing resources by manipulating identifiers (e.g., changing `?user_id=123` to `?user_id=124`)
- Missing function-level access control on API endpoints
- CORS misconfiguration allowing untrusted origins
- Privilege escalation from standard user to admin
- JWT token tampering when signature is not validated

**Mitigation:**
- Deny access by default; explicitly grant permissions
- Implement server-side access control — never rely on client-side hiding
- Log access control failures and alert on repeated violations
- Use rate limiting to limit automated IDOR enumeration
- Invalidate JWT tokens server-side on logout

---

## A02:2021 — Cryptographic Failures (↑ from #3, formerly "Sensitive Data Exposure")

**What it is:** Failures related to cryptography (or lack thereof) that lead to exposure of sensitive data. This includes passwords, credit card numbers, health records, and personal information.

**Common vulnerabilities:**
- Transmitting data in cleartext (HTTP instead of HTTPS)
- Use of weak or deprecated algorithms: MD5, SHA-1, DES, RC4
- Weak key generation or hardcoded cryptographic keys
- Improper certificate validation (SSL stripping)
- Passwords stored without proper hashing (bcrypt, Argon2, PBKDF2)

**Mitigation:**
- Encrypt all sensitive data in transit with TLS 1.2+ and enforce HSTS
- Use strong, modern algorithms: AES-256-GCM, RSA-4096, ChaCha20-Poly1305
- Hash passwords with bcrypt (cost ≥12), Argon2id, or scrypt
- Never store unnecessary sensitive data — classify and minimise
- Disable caching for responses containing sensitive data

---

## A03:2021 — Injection (↓ from #1)

**What it is:** Injection flaws occur when hostile data is sent to an interpreter as part of a command or query. SQL, NoSQL, OS command, LDAP, and expression language injections are the most common.

**Attack example (SQL Injection):**
```sql
-- Vulnerable query
SELECT * FROM users WHERE username = '$input';
-- Attacker input: ' OR '1'='1
-- Resulting query bypasses authentication
SELECT * FROM users WHERE username = '' OR '1'='1';
```

**Common vulnerability types:**
- SQL Injection: Manipulating database queries
- OS Command Injection: Executing system commands via user input
- LDAP Injection: Manipulating directory service queries
- Server-Side Template Injection (SSTI): Code execution via template engines
- XML/XPath Injection: Manipulating XML parsers

**Mitigation:**
- Use parameterised queries / prepared statements exclusively
- Apply input validation using an allowlist approach
- Escape special characters for the specific interpreter
- Use ORM frameworks with care — validate ORM-generated queries
- Implement least-privilege database accounts

---

## A04:2021 — Insecure Design (NEW)

**What it is:** A new category focusing on risks related to design flaws. An insecure design cannot be fixed by a perfect implementation — it requires fundamental redesign. Security must be integrated into the SDLC from day one.

**Examples:**
- Credential recovery flows that reveal whether an account exists (user enumeration)
- Retail systems that permit bulk purchasing without bot detection
- Applications that store cleartext passwords in logs
- Single-factor authentication for administrative functions

**Mitigation:**
- Apply Threat Modelling (STRIDE, PASTA) during design phase
- Integrate security requirements alongside functional requirements
- Use security design patterns: defence in depth, fail secure, least privilege
- Conduct regular design reviews with security involvement
- Implement rate limiting, anti-automation, and fraud detection by design

---

## A05:2021 — Security Misconfiguration (↑ from #6)

**What it is:** The most commonly seen issue. Includes missing security hardening, unnecessary features enabled, default credentials unchanged, error messages revealing stack traces, and cloud storage buckets set to public.

**Common examples:**
- Default credentials on network devices, databases, cloud services
- Unnecessary ports, services, pages, accounts, or privileges
- Verbose error messages leaking framework, version, or stack details
- Missing security headers (CSP, HSTS, X-Frame-Options)
- S3 buckets, GCS buckets publicly readable
- XML external entity processing enabled (XXE)

**Mitigation:**
- Maintain a hardening checklist per technology stack
- Automate configuration scanning (CIS Benchmarks, AWS Security Hub)
- Implement a repeatable hardening process for all environments
- Conduct regular security scanning and diff against baseline
- Use infrastructure-as-code with security policies baked in

---

## A06:2021 — Vulnerable and Outdated Components (↑ from #9)

**What it is:** Using components (libraries, frameworks, OS) with known vulnerabilities. The Log4Shell (CVE-2021-44228) vulnerability in Apache Log4j is a prime example — affecting millions of applications that used the library.

**Risk factors:**
- Not tracking component versions and their CVE exposure
- Not subscribing to vendor security advisories
- Patching OS and middleware but not application libraries
- Not testing compatibility of updates (leading to deferred patching)

**Mitigation:**
- Maintain a Software Bill of Materials (SBOM)
- Use dependency scanning tools: Dependabot, Snyk, OWASP Dependency-Check
- Subscribe to CVE feeds and vendor advisories
- Establish a patch management SLA: Critical ≤24h, High ≤7 days, Medium ≤30 days
- Remove unused dependencies, features, files, and documentation

---

## A07:2021 — Identification and Authentication Failures (↓ from #2)

**What it is:** Confirmation of user identity, authentication, and session management. Failures allow attackers to assume other users' identities temporarily or permanently.

**Common vulnerabilities:**
- Permitting brute force or credential stuffing attacks
- Permitting weak or well-known passwords (Password1, 123456)
- Missing or ineffective MFA
- Exposing session IDs in URLs
- Not rotating session IDs after successful login (session fixation)
- Not properly invalidating sessions on logout

**Mitigation:**
- Implement Multi-Factor Authentication (MFA) for all accounts
- Use a password manager-friendly approach: no complexity rules, check against known-breached password lists (HaveIBeenPwned API)
- Implement account lockout with exponential backoff after 5 failed attempts
- Use cryptographically strong, random session IDs (≥128 bits)
- Never expose session tokens in URLs or logs

---

## A08:2021 — Software and Data Integrity Failures (NEW)

**What it is:** Code and infrastructure that does not protect against integrity violations. Includes insecure CI/CD pipelines, auto-update without signature verification, and deserialisation of untrusted data.

**Examples:**
- NPM packages compromised via supply chain attack (event-stream, ua-parser-js)
- Applications that deserialise attacker-controlled objects (Java serialisation, pickle)
- CI/CD pipelines that can be compromised to inject malicious code
- Applications using CDN-hosted resources without Subresource Integrity (SRI) hashes

**Mitigation:**
- Verify code signing and digital signatures for software packages
- Ensure libraries are consumed from trusted repositories
- Use SRI hashes for CDN-hosted JavaScript/CSS
- Review CI/CD pipeline security — restrict pipeline modification rights
- Avoid deserialising data from untrusted sources; use safe serialisation formats (JSON, protobuf)

---

## A09:2021 — Security Logging and Monitoring Failures (↑ from #10)

**What it is:** Without sufficient logging and monitoring, breaches cannot be detected. Studies show that the average time to detect a breach is over 200 days — often detected by external parties.

**What should be logged:**
- All authentication events (success and failure)
- All access control failures
- All input validation failures
- High-value transactions and sensitive data access
- Exceptions and error conditions

**Mitigation:**
- Ensure logs include: timestamp, user identity, source IP, action, outcome
- Forward logs to a SIEM (Splunk, Elastic, Microsoft Sentinel) for centralised analysis
- Implement alerting on critical events: multiple failed logins, privilege escalation
- Protect log integrity — logs should be write-only for application accounts
- Test your detection capability with regular tabletop exercises

---

## A10:2021 — Server-Side Request Forgery (NEW, SSRF)

**What it is:** SSRF flaws occur when a web application fetches a remote resource without validating the user-supplied URL. Attackers can coerce the server to make requests to internal services, cloud metadata endpoints, or localhost.

**Attack examples:**
- Cloud metadata theft: `http://169.254.169.254/latest/meta-data/iam/security-credentials/`
- Internal service enumeration: `http://localhost:6379/` (Redis)
- Port scanning internal networks via the server
- Bypassing WAF/IP allowlists since requests originate from the trusted server

**Mitigation:**
- Sanitise and validate all client-supplied input URLs
- Enforce URL allowlist for permitted destinations and schemes (deny file://, gopher://, ftp://)
- Do not send raw error responses to clients — these leak internal network information
- Deploy SSRF-specific WAF rules
- In cloud environments, enforce IMDSv2 (which requires session tokens) to prevent metadata theft
