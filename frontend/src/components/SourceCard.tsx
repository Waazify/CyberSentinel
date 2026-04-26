import { Source } from "@/types/chat";
import { BookOpen, ExternalLink } from "lucide-react";

interface Props {
  sources: Source[];
}

const FILE_EMOJI: Record<string, string> = {
  owasp_top10: "🛡️",
  nist_framework: "📜",
  zero_trust: "🔐",
  ransomware_response: "🦠",
  phishing_mitigation: "🎣",
  cloud_security: "☁️",
  threat_intelligence: "🎯",
  incident_response: "🚨",
};

function getEmoji(filename: string): string {
  const key = filename.replace(".md", "");
  return FILE_EMOJI[key] ?? "📄";
}

export function SourceCard({ sources }: Props) {
  if (!sources.length) return null;

  return (
    <div className="mt-3 pt-3 border-t border-zinc-700/50">
      <div className="flex items-center gap-1.5 mb-2">
        <BookOpen size={12} className="text-zinc-500" />
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Knowledge Base Sources
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((src) => (
          <div
            key={src.filename}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-800 border border-zinc-700 text-xs text-zinc-300 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors"
            title={`Relevance: ${(src.relevance * 100).toFixed(0)}%`}
          >
            <span>{getEmoji(src.filename)}</span>
            <span>{src.title}</span>
            <span className="text-zinc-600 text-[10px]">
              {(src.relevance * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
