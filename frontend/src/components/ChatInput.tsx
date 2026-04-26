"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Square } from "lucide-react";

interface Props {
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const EXAMPLE_PROMPTS = [
  "What is Log4Shell and how do I mitigate it?",
  "Analyze this log: 192.168.1.10 - - [25/Apr/2026:10:23:01] \"GET /admin?id=1'+OR+'1'='1 HTTP/1.1\" 200",
  "What are the OWASP Top 10 vulnerabilities for 2021?",
  "Assess the security of example.com",
  "Explain Zero Trust Architecture and how to implement it",
];

export function ChatInput({ onSend, isLoading, disabled }: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleExampleClick = (prompt: string) => {
    setValue(prompt);
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-zinc-800 bg-zinc-950/80 backdrop-blur-sm p-4">
      {/* Example prompts — only shown when input is empty */}
      {!value && !isLoading && (
        <div className="flex flex-wrap gap-2 mb-3">
          {EXAMPLE_PROMPTS.slice(0, 3).map((p) => (
            <button
              key={p}
              onClick={() => handleExampleClick(p)}
              className="text-xs px-2.5 py-1 rounded-full border border-zinc-700 text-zinc-400 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors truncate max-w-[280px]"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-3">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder="Ask about threats, vulnerabilities, compliance, or paste a log entry..."
          rows={1}
          disabled={disabled}
          maxLength={4000}
          className="flex-1 resize-none bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-50 transition-colors min-h-[44px] max-h-[160px]"
        />
        <button
          onClick={handleSend}
          disabled={!value.trim() || isLoading || disabled}
          className="shrink-0 w-11 h-11 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white flex items-center justify-center transition-colors"
          aria-label={isLoading ? "Stop" : "Send message"}
        >
          {isLoading ? (
            <Square size={16} className="fill-current" />
          ) : (
            <Send size={16} />
          )}
        </button>
      </div>

      <p className="text-[11px] text-zinc-600 mt-2">
        CyberSentinel is scoped to cybersecurity topics only · Press Enter to send
      </p>
    </div>
  );
}
