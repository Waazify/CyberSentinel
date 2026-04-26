"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Message } from "@/types/chat";
import { ToolIndicator } from "./ToolIndicator";
import { SourceCard } from "./SourceCard";
import { Shield, User, AlertTriangle } from "lucide-react";
import { ComponentPropsWithoutRef } from "react";

interface Props {
  message: Message;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex items-start gap-3 justify-end mb-4">
        <div className="max-w-[75%] px-4 py-3 rounded-2xl rounded-tr-sm bg-cyan-600 text-white text-sm leading-relaxed">
          {message.content}
        </div>
        <div className="shrink-0 w-8 h-8 rounded-full bg-zinc-700 border border-zinc-600 flex items-center justify-center">
          <User size={14} className="text-zinc-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 mb-4">
      {/* Avatar */}
      <div className="shrink-0 w-8 h-8 rounded-full bg-cyan-900 border border-cyan-700 flex items-center justify-center">
        <Shield size={14} className="text-cyan-400" />
      </div>

      {/* Message body */}
      <div className="flex-1 min-w-0">
        {/* Tool invocation indicators */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <ToolIndicator toolCalls={message.toolCalls} />
        )}

        {/* Thinking state — before first token */}
        {message.isStreaming && !message.content && !message.error && (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:300ms]" />
            </span>
            <span>Analysing...</span>
          </div>
        )}

        {/* Error state */}
        {message.error && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            <AlertTriangle size={14} />
            <span>{message.error}</span>
          </div>
        )}

        {/* Markdown content */}
        {message.content && (
          <div className="prose prose-invert prose-sm max-w-none text-zinc-200">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Code blocks
                code({ inline, className, children, ...props }: ComponentPropsWithoutRef<"code"> & { inline?: boolean }) {
                  const match = /language-(\w+)/.exec(className || "");
                  if (!inline) {
                    return (
                      <pre className="bg-zinc-900 border border-zinc-700 rounded-lg p-3 overflow-x-auto my-2">
                        <code className={`text-xs text-green-300 font-mono ${match ? `language-${match[1]}` : ""}`} {...props}>
                          {children}
                        </code>
                      </pre>
                    );
                  }
                  return (
                    <code className="bg-zinc-800 text-cyan-300 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
                      {children}
                    </code>
                  );
                },
                // Tables
                table({ children }) {
                  return (
                    <div className="overflow-x-auto my-3">
                      <table className="min-w-full text-xs border border-zinc-700 rounded-lg overflow-hidden">
                        {children}
                      </table>
                    </div>
                  );
                },
                thead({ children }) {
                  return <thead className="bg-zinc-800 text-zinc-300">{children}</thead>;
                },
                th({ children }) {
                  return <th className="px-3 py-2 text-left font-semibold border-b border-zinc-700">{children}</th>;
                },
                td({ children }) {
                  return <td className="px-3 py-2 border-b border-zinc-800 text-zinc-300">{children}</td>;
                },
                // Headings
                h1({ children }) {
                  return <h1 className="text-base font-bold text-white mt-4 mb-2">{children}</h1>;
                },
                h2({ children }) {
                  return <h2 className="text-sm font-bold text-cyan-300 mt-3 mb-1.5 border-b border-zinc-700 pb-1">{children}</h2>;
                },
                h3({ children }) {
                  return <h3 className="text-sm font-semibold text-zinc-200 mt-2 mb-1">{children}</h3>;
                },
                // Lists
                ul({ children }) {
                  return <ul className="list-disc list-outside ml-4 space-y-1 my-2">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="list-decimal list-outside ml-4 space-y-1 my-2">{children}</ol>;
                },
                li({ children }) {
                  return <li className="text-zinc-300">{children}</li>;
                },
                // Blockquotes
                blockquote({ children }) {
                  return (
                    <blockquote className="border-l-2 border-cyan-500 pl-3 italic text-zinc-400 my-2">
                      {children}
                    </blockquote>
                  );
                },
                // Links — open external URLs in a new tab
                a({ href, children }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 transition-colors"
                    >
                      {children}
                    </a>
                  );
                },
                // Strong
                strong({ children }) {
                  return <strong className="font-semibold text-white">{children}</strong>;
                },
                // Paragraphs
                p({ children }) {
                  return <p className="mb-2 last:mb-0 text-zinc-200 leading-relaxed">{children}</p>;
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
            {/* Streaming cursor */}
            {message.isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-0.5 animate-pulse align-text-bottom" />
            )}
          </div>
        )}

        {/* Source attribution */}
        {!message.isStreaming && message.sources && message.sources.length > 0 && (
          <SourceCard sources={message.sources} />
        )}
      </div>
    </div>
  );
}
