"use client";

import { useEffect, useRef, useCallback } from "react";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { Sidebar } from "./Sidebar";
import { Shield, Wifi } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/contexts/AuthContext";
import { useSessions } from "@/hooks/useSessions";

export function ChatWindow() {
  const { token, email, logout } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  const { sessions, loading: sessionsLoading, refresh, deleteSession, loadMessages } = useSessions(token);

  const { messages, isLoading, sendMessage, startNewChat, loadSession, sessionId } = useChat(
    token,
    refresh // refresh sidebar after each completed message
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const handleSelectSession = useCallback(
    async (sid: string) => {
      const history = await loadMessages(sid);
      loadSession(sid, history);
    },
    [loadMessages, loadSession]
  );

  const handleNewChat = useCallback(() => {
    startNewChat();
  }, [startNewChat]);

  const handleDeleteSession = useCallback(
    async (sid: string) => {
      await deleteSession(sid);
      if (sid === sessionId) startNewChat();
    },
    [deleteSession, sessionId, startNewChat]
  );

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100">
      {/* Left sidebar */}
      <Sidebar
        sessions={sessions}
        activeSessionId={sessionId}
        loading={sessionsLoading}
        email={email}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onLogout={logout}
      />

      {/* Main chat area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-cyan-900/50 border border-cyan-700/50">
              <Shield size={15} className="text-cyan-400" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-wide">CyberSentinel</h1>
              <p className="text-[11px] text-zinc-500">AI Security Operations Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isLoading ? (
              <>
                <Wifi size={12} className="text-cyan-400 animate-pulse" />
                <span className="text-[11px] text-cyan-400">Streaming</span>
              </>
            ) : (
              <>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[11px] text-zinc-500">Ready</span>
              </>
            )}
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
          {messages.length === 0 ? (
            <WelcomeScreen />
          ) : (
            <div className="max-w-3xl mx-auto space-y-1">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <div className="shrink-0 max-w-3xl w-full mx-auto">
          <ChatInput onSend={sendMessage} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}

function WelcomeScreen() {
  const capabilities = [
    { icon: "🔍", title: "CVE Lookup", desc: "CVSS scores, affected systems, and mitigations for any CVE" },
    { icon: "📋", title: "Log Analysis", desc: "Instant threat analysis with MITRE ATT&CK mapping" },
    { icon: "🛡️", title: "Security Assessment", desc: "Evaluate domain security posture — headers, HTTPS, DNS, email auth" },
    { icon: "📚", title: "Knowledge Base", desc: "Grounded in OWASP, NIST CSF, Zero Trust, Ransomware Response & more" },
  ];

  return (
    <div className="max-w-2xl mx-auto mt-8 text-center">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 rounded-2xl bg-cyan-900/40 border border-cyan-700/40 flex items-center justify-center">
          <Shield size={32} className="text-cyan-400" />
        </div>
      </div>
      <h2 className="text-xl font-bold text-white mb-2">CyberSentinel</h2>
      <p className="text-sm text-zinc-400 mb-8 max-w-md mx-auto">
        Your AI-powered Security Operations assistant. Ask about threats, analyse logs,
        look up CVEs, or assess domain security posture.
      </p>
      <div className="grid grid-cols-2 gap-3 text-left">
        {capabilities.map((cap) => (
          <div key={cap.title} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="text-xl mb-2">{cap.icon}</div>
            <div className="text-sm font-semibold text-white mb-1">{cap.title}</div>
            <div className="text-xs text-zinc-500 leading-relaxed">{cap.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
