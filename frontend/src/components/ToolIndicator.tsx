import { ToolCall } from "@/types/chat";
import { Wrench, CheckCircle, Loader2 } from "lucide-react";

interface Props {
  toolCalls: ToolCall[];
}

const TOOL_ICONS: Record<string, string> = {
  lookup_cve: "🔍",
  analyze_log_entry: "📋",
  security_score_checker: "🛡️",
};

export function ToolIndicator({ toolCalls }: Props) {
  if (!toolCalls.length) return null;

  return (
    <div className="flex flex-col gap-1.5 mb-3">
      {toolCalls.map((tc, i) => (
        <div
          key={`${tc.tool}-${i}`}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
            tc.status === "running"
              ? "bg-amber-500/10 border-amber-500/30 text-amber-300 animate-pulse"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
          }`}
        >
          {tc.status === "running" ? (
            <Loader2 size={12} className="animate-spin shrink-0" />
          ) : (
            <CheckCircle size={12} className="shrink-0" />
          )}
          <span className="mr-0.5">{TOOL_ICONS[tc.tool] ?? "⚙️"}</span>
          <span className="font-semibold">{tc.display_name}</span>
          {tc.input_preview && (
            <span className="text-zinc-500 truncate max-w-[200px]">
              — {tc.input_preview}
            </span>
          )}
          {tc.status === "running" && (
            <span className="ml-auto text-amber-400/70">running...</span>
          )}
          {tc.status === "done" && (
            <span className="ml-auto text-emerald-500/70">complete</span>
          )}
        </div>
      ))}
    </div>
  );
}
