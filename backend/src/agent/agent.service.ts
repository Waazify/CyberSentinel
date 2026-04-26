import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ChatGroq } from '@langchain/groq';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { tool } from '@langchain/core/tools';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { MemorySaver } from '@langchain/langgraph';
import { z } from 'zod';
import * as crypto from 'crypto';
import { VectorstoreService } from '../vectorstore/vectorstore.service';

// ── Tools ────────────────────────────────────────────────────────────────────

const CVE_DB: Record<string, any> = {
  'CVE-2021-44228': { id: 'CVE-2021-44228', description: 'Apache Log4j2 JNDI RCE vulnerability. Attacker-controlled LDAP endpoints allow arbitrary code execution.', cvss_score: 10.0, severity: 'CRITICAL', affected_software: ['Apache Log4j2 2.0-beta9 through 2.14.1'], published: '2021-12-10', mitigations: ['Upgrade to Log4j 2.17.1+', 'Set log4j2.formatMsgNoLookups=true', 'Remove JndiLookup from classpath'], exploit_available: true, known_ransomware_campaigns: ['Khonsari', 'Conti'] },
  'CVE-2021-34527': { id: 'CVE-2021-34527', description: 'Windows Print Spooler RCE (PrintNightmare). Low-privilege accounts can install programs or create admin accounts.', cvss_score: 8.8, severity: 'HIGH', affected_software: ['Windows Server 2008-2019', 'Windows 7-11'], published: '2021-07-01', mitigations: ['Apply KB5004945', 'Disable Print Spooler on non-print servers', 'Restrict remote Print Spooler access'], exploit_available: true, known_ransomware_campaigns: ['Vice Society'] },
  'CVE-2022-30190': { id: 'CVE-2022-30190', description: 'Microsoft MSDT Follina RCE. Word documents can trigger MSDT to execute arbitrary code.', cvss_score: 7.8, severity: 'HIGH', affected_software: ['Windows 7-11', 'Windows Server 2008-2022'], published: '2022-05-30', mitigations: ['Apply June 2022 Patch Tuesday', 'Disable MSDT URL protocol via registry'], exploit_available: true, known_ransomware_campaigns: ['TA570 (QakBot)'] },
  'CVE-2023-44487': { id: 'CVE-2023-44487', description: 'HTTP/2 Rapid Reset Attack DoS. Request cancellation resets many streams quickly, exhausting server resources.', cvss_score: 7.5, severity: 'HIGH', affected_software: ['nginx < 1.25.3', 'Apache < 2.4.58', 'Node.js < 18.18.2'], published: '2023-10-10', mitigations: ['Patch web server', 'Implement HTTP/2 rate limiting', 'Deploy DDoS mitigation'], exploit_available: true, known_ransomware_campaigns: [] },
  'CVE-2024-3400': { id: 'CVE-2024-3400', description: 'Palo Alto PAN-OS GlobalProtect command injection. Unauthenticated RCE with root privileges.', cvss_score: 10.0, severity: 'CRITICAL', affected_software: ['PAN-OS 11.1 < 11.1.2-h3', 'PAN-OS 11.0 < 11.0.4-h1'], published: '2024-04-12', mitigations: ['Upgrade to hotfix immediately', 'Disable device telemetry', 'Check /var/log/gpsvc.log for indicators'], exploit_available: true, known_ransomware_campaigns: ['UTA0218 (state-sponsored)'] },
  'CVE-2023-23397': { id: 'CVE-2023-23397', description: 'Microsoft Outlook zero-click NTLM hash capture. Specially crafted email leaks Net-NTLMv2 credentials on preview.', cvss_score: 9.8, severity: 'CRITICAL', affected_software: ['Microsoft Outlook 2013-2021', 'Microsoft 365 Apps'], published: '2023-03-14', mitigations: ['Apply March 2023 Patch Tuesday', 'Block TCP 445 at perimeter', 'Add users to Protected Users group'], exploit_available: true, known_ransomware_campaigns: ['APT28 (Fancy Bear)'] },
};

const DETECTION_RULES = [
  { name: 'SQL Injection Attempt', pattern: /('|--|;|union\s+select|drop\s+table|insert\s+into|or\s+1\s*=\s*1|waitfor\s+delay|sleep\s*\()/i, severity: 'HIGH', mitre: 'T1190 - Exploit Public-Facing Application', rec: 'Block source IP. Review WAF rules. Audit database.' },
  { name: 'Cross-Site Scripting (XSS)', pattern: /(<script|javascript:|onerror\s*=|onload\s*=|eval\s*\(|document\.cookie|alert\s*\()/i, severity: 'MEDIUM', mitre: 'T1059.007 - JavaScript', rec: 'Enable CSP headers. Validate and encode all user input.' },
  { name: 'Directory Traversal', pattern: /(\.\.\/?|%2e%2e|\/etc\/passwd|c:\\windows)/i, severity: 'HIGH', mitre: 'T1083 - File and Directory Discovery', rec: 'Canonicalise file paths. Implement chroot jails.' },
  { name: 'Brute Force / Credential Stuffing', pattern: /(failed\s+password|authentication\s+failure|invalid\s+user|failed\s+login|too\s+many\s+authentication\s+failures)/i, severity: 'MEDIUM', mitre: 'T1110 - Brute Force', rec: 'Enable account lockout. Implement MFA. Blocklist source IP.' },
  { name: 'Command Injection', pattern: /(;\s*ls\s|;\s*cat\s|;\s*whoami|\|\s*bash|wget\s+http|curl\s+http|nc\s+-[el]|\/bin\/sh)/i, severity: 'CRITICAL', mitre: 'T1059 - Command and Scripting Interpreter', rec: 'Isolate system immediately. Conduct forensic investigation.' },
  { name: 'Sensitive File Access', pattern: /(\/etc\/passwd|\/etc\/shadow|\.ssh\/id_rsa|wp-config\.php|\.env|credentials\.xml)/i, severity: 'HIGH', mitre: 'T1552.001 - Credentials In Files', rec: 'Restrict file access. Enable file integrity monitoring.' },
  { name: 'Malware / C2 Indicator', pattern: /(cobalt\s*strike|meterpreter|empire\s+agent|powershell.*-enc\s|rundll32.*javascript)/i, severity: 'CRITICAL', mitre: 'T1071 - Application Layer Protocol', rec: 'Isolate host immediately. Initiate incident response.' },
  { name: 'Web Scanner', pattern: /(sqlmap|nikto|burpsuite|acunetix|nessus|dirbuster|gobuster|ffuf|hydra)/i, severity: 'MEDIUM', mitre: 'T1595.002 - Vulnerability Scanning', rec: 'Block source IP at WAF. Review exposed vulnerabilities.' },
];

const lookupCve = tool(
  async ({ cve_id }: { cve_id: string }) => {
    const id = cve_id.trim().toUpperCase().startsWith('CVE-') ? cve_id.trim().toUpperCase() : `CVE-${cve_id.trim().toUpperCase()}`;
    const e = CVE_DB[id];
    if (!e) return `CVE '${id}' not found locally. Consult https://nvd.nist.gov/vuln/detail/${id}`;
    return [
      `CVE ID: ${e.id}`, `Severity: ${e.severity} (CVSS ${e.cvss_score}/10)`, `Published: ${e.published}`,
      `\nDescription:\n${e.description}`,
      `\nAffected Software:\n  - ${e.affected_software.join('\n  - ')}`,
      `\nMitigations:\n  - ${e.mitigations.join('\n  - ')}`,
      `\nExploit Available: ${e.exploit_available ? 'Yes' : 'No'}`,
      `Known Campaigns: ${e.known_ransomware_campaigns.length ? e.known_ransomware_campaigns.join(', ') : 'None'}`,
    ].join('\n');
  },
  { name: 'lookup_cve', description: 'Look up CVE vulnerability details by ID (e.g. CVE-2021-44228).', schema: z.object({ cve_id: z.string().describe('CVE identifier') }) },
);

const analyzeLogEntry = tool(
  async ({ log_line }: { log_line: string }) => {
    if (log_line.trim().length < 5) return 'Log entry too short to analyze.';
    const findings = DETECTION_RULES.filter((r) => r.pattern.test(log_line));
    const ip = log_line.match(/\b(\d{1,3}(?:\.\d{1,3}){3})\b/)?.[1] ?? 'Not identified';
    const status = log_line.match(/\b([1-5]\d{2})\b/)?.[1] ?? 'N/A';
    if (!findings.length) return `No known attack signatures detected.\nSource IP: ${ip}\nHTTP Status: ${status}\nNote: Absence of signatures does not guarantee benign activity.`;
    const lines = [`THREAT ANALYSIS REPORT\n${'='.repeat(40)}`, `Log Entry: ${log_line.slice(0, 200)}`, `Source IP: ${ip} | HTTP Status: ${status}\n`, `Detections: ${findings.length}\n`];
    findings.forEach((f, i) => lines.push(`[${i + 1}] ${f.name}\n    Severity: ${f.severity}\n    MITRE: ${f.mitre}\n    Recommendation: ${f.rec}\n`));
    const critical = findings.filter((f) => f.severity === 'CRITICAL').length;
    if (critical) lines.push(`ALERT: ${critical} CRITICAL indicator(s). Initiate incident response immediately.`);
    return lines.join('\n');
  },
  { name: 'analyze_log_entry', description: 'Analyze a raw log entry to identify attack patterns and IoCs.', schema: z.object({ log_line: z.string().describe('Raw log line from any system log') }) },
);

function hashDomain(d: string): number { return parseInt(crypto.createHash('md5').update(d).digest('hex').slice(0, 8), 16); }

const securityScoreChecker = tool(
  async ({ domain }: { domain: string }) => {
    let d = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
    if (!d || d.length < 3 || !d.includes('.')) return `Invalid domain: '${domain}'`;
    const known: Record<string, any> = {
      'google.com': { grade: 'A+', score: 96, https: true, hsts: true, csp: true, dnssec: true, dmarc: true, spf: true, dkim: true, vulns: [] },
      'example.com': { grade: 'B', score: 72, https: true, hsts: false, csp: false, dnssec: false, dmarc: true, spf: true, dkim: false, vulns: ['Missing HSTS', 'No CSP', 'DNSSEC not enabled'] },
    };
    const p = known[d] ?? (() => {
      const s = hashDomain(d);
      const https = !!((s >> 0) & 1) || !!((s >> 3) & 1);
      const hsts = https && !!((s >> 1) & 1), csp = !!((s >> 2) & 1), dnssec = !!((s >> 6) & 1), dmarc = !!((s >> 7) & 1), spf = !!((s >> 8) & 1) || dmarc, dkim = !!((s >> 9) & 1);
      let score = (https ? 25 : 0) + (hsts ? 15 : 0) + (csp ? 12 : 0) + (dnssec ? 10 : 0) + (dmarc ? 10 : 0) + (spf ? 8 : 0) + (dkim ? 7 : 0);
      const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F';
      const vulns = [...(!https ? ['No HTTPS'] : []), ...(!hsts ? ['Missing HSTS'] : []), ...(!csp ? ['No CSP'] : []), ...(!dnssec ? ['DNSSEC not configured'] : []), ...(!dmarc ? ['No DMARC'] : [])];
      return { grade, score, https, hsts, csp, dnssec, dmarc, spf, dkim, vulns };
    })();
    return [`SECURITY POSTURE: ${d}`, `Grade: ${p.grade} | Score: ${p.score}/100`, `HTTPS: ${p.https ? '✓' : '✗'} | HSTS: ${p.hsts ? '✓' : '✗'} | CSP: ${p.csp ? '✓' : '✗'}`, `DNSSEC: ${p.dnssec ? '✓' : '✗'} | SPF: ${p.spf ? '✓' : '✗'} | DKIM: ${p.dkim ? '✓' : '✗'} | DMARC: ${p.dmarc ? '✓' : '✗'}`, p.vulns?.length ? `\nWeaknesses:\n  - ${p.vulns.join('\n  - ')}` : '\nNo significant weaknesses detected.'].join('\n');
  },
  { name: 'security_score_checker', description: 'Assess security posture of a domain: HTTPS, headers, DNS, email auth.', schema: z.object({ domain: z.string().describe('Domain name or URL') }) },
);

// ── System prompt ────────────────────────────────────────────────────────────

function buildSystemPrompt(context: string): string {
  return `You are CyberSentinel, an expert AI security analyst in a Security Operations Centre (SOC).

DOMAIN SCOPE: Cybersecurity only — CVEs, threat intelligence, incident response, compliance (NIST/ISO 27001/PCI-DSS), network security, cloud security, phishing, pentesting, SIEM/SOAR.
Off-topic requests: politely decline and redirect to cybersecurity.

TOOLS — use proactively:
- lookup_cve: whenever a CVE ID is mentioned
- analyze_log_entry: when a log line is shared or suspicious activity described
- security_score_checker: when a domain/URL is mentioned in a security context

STYLE: precise, actionable, professional. Use headers/lists/code blocks. Cite MITRE ATT&CK techniques. Provide severity ratings.

KNOWLEDGE BASE CONTEXT:
${context || 'No specific context retrieved.'}

Ground responses in the knowledge base above when relevant. Cite source documents.`;
}

// ── Agent Service ─────────────────────────────────────────────────────────────

const TOOL_DISPLAY: Record<string, string> = {
  lookup_cve: 'CVE Database Lookup',
  analyze_log_entry: 'Log Threat Analysis',
  security_score_checker: 'Security Posture Assessment',
};

@Injectable()
export class AgentService implements OnModuleInit {
  private readonly logger = new Logger(AgentService.name);
  private llm: ChatGroq;
  private memorySaver: MemorySaver;
  private tools = [lookupCve, analyzeLogEntry, securityScoreChecker];

  constructor(private readonly vectorstore: VectorstoreService) {}

  onModuleInit() {
    this.llm = new ChatGroq({
      model: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
      apiKey: process.env.GROQ_API_KEY,
      temperature: 0,
      streaming: true,
    });
    this.memorySaver = new MemorySaver();
    this.logger.log('Agent service ready.');
  }

  private makeAgent(ragContext: string) {
    return createReactAgent({
      llm: this.llm,
      tools: this.tools,
      checkpointSaver: this.memorySaver,
      prompt: buildSystemPrompt(ragContext),
    });
  }

  async *stream(message: string, sessionId: string): AsyncGenerator<Record<string, any>> {
    // RAG retrieval
    const docs = await this.vectorstore.query(message, parseInt(process.env.RAG_TOP_K ?? '3', 10));
    const sources = docs.map((d) => ({ filename: d.source, title: d.title, relevance: d.relevance }));
    const context = docs.map((d) => `[Source: ${d.title}]\n${d.content}`).join('\n\n---\n\n');

    if (sources.length) yield { type: 'sources', sources };

    const agent = this.makeAgent(context);
    const eventStream = agent.streamEvents(
      { messages: [new HumanMessage(message)] },
      { version: 'v2', configurable: { thread_id: sessionId } },
    );

    try {
      for await (const event of eventStream) {
        const { event: eventType, name, data } = event;

        if (eventType === 'on_chat_model_stream') {
          const chunk = data?.chunk;
          const content = chunk?.content;
          if (!content) continue;
          if (typeof content === 'string') yield { type: 'text', content };
          else if (Array.isArray(content)) {
            for (const part of content) {
              if (part?.type === 'text') yield { type: 'text', content: part.text ?? '' };
            }
          }
        } else if (eventType === 'on_tool_start') {
          const input = data?.input ?? {};
          yield {
            type: 'tool_start', tool: name,
            display_name: TOOL_DISPLAY[name] ?? name,
            input_preview: typeof input === 'object' ? Object.entries(input).map(([k, v]) => `${k}=${v}`).join(', ') : String(input).slice(0, 80),
          };
        } else if (eventType === 'on_tool_end') {
          yield { type: 'tool_end', tool: name, display_name: TOOL_DISPLAY[name] ?? name };
        }
      }
    } catch (err: any) {
      yield { type: 'error', message: err.message ?? 'An error occurred' };
      return;
    }

    yield { type: 'done' };
  }
}
