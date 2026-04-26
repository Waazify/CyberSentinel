"use client";

import { Shield, Plus, LogOut, MessageSquare, Trash2, Loader2 } from "lucide-react";
import { Session } from "@/hooks/useSessions";

interface Props {
  sessions: Session[];
  activeSessionId: string;
  loading: boolean;
  email: string | null;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onLogout: () => void;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function Sidebar({
  sessions,
  activeSessionId,
  loading,
  email,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onLogout,
}: Props) {
  return (
    <aside className="w-60 shrink-0 flex flex-col h-screen bg-zinc-900 border-r border-zinc-800">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-zinc-800">
        <div className="w-7 h-7 rounded-lg bg-cyan-900/50 border border-cyan-700/50 flex items-center justify-center shrink-0">
          <Shield size={14} className="text-cyan-400" />
        </div>
        <span className="text-sm font-bold text-white tracking-wide">CyberSentinel</span>
      </div>

      {/* New chat */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-zinc-700 text-xs text-zinc-400 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
        >
          <Plus size={13} />
          New Chat
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto px-3 pb-2">
        {loading && sessions.length === 0 ? (
          <div className="flex justify-center py-6">
            <Loader2 size={16} className="animate-spin text-zinc-600" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-center text-xs text-zinc-600 py-6">No conversations yet</p>
        ) : (
          <div className="space-y-0.5">
            <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider px-2 py-2">
              Recent
            </p>
            {sessions.map((s) => (
              <div
                key={s.session_id}
                className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors ${
                  s.session_id === activeSessionId
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
                onClick={() => onSelectSession(s.session_id)}
              >
                <MessageSquare size={13} className="shrink-0 opacity-60" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs truncate leading-tight">{s.title}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">{timeAgo(s.updated_at)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(s.session_id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-400 transition-all shrink-0"
                  title="Delete session"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User / logout */}
      <div className="px-3 pb-4 border-t border-zinc-800 pt-3">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="w-6 h-6 rounded-full bg-cyan-900/50 border border-cyan-700/50 flex items-center justify-center shrink-0">
            <span className="text-[10px] text-cyan-400 font-bold">
              {email?.[0]?.toUpperCase() ?? "?"}
            </span>
          </div>
          <p className="text-xs text-zinc-400 truncate flex-1">{email}</p>
          <button
            onClick={onLogout}
            className="p-1 rounded text-zinc-600 hover:text-red-400 transition-colors shrink-0"
            title="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
