"use client";

import { useState, useCallback, useRef } from "react";
import { Message, SSEEvent, ToolCall } from "@/types/chat";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function useChat(token: string | null, onMessageSent?: () => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>(generateId());
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const updateLastAssistantMessage = useCallback(
    (updater: (msg: Message) => Message) => {
      setMessages((prev) => {
        const idx = [...prev].reverse().findIndex((m) => m.role === "assistant");
        if (idx === -1) return prev;
        const realIdx = prev.length - 1 - idx;
        const updated = [...prev];
        updated[realIdx] = updater(updated[realIdx]);
        return updated;
      });
    },
    []
  );

  const sendMessage = useCallback(
    async (userText: string) => {
      const trimmed = userText.trim();
      if (!trimmed || isLoading || !token) return;

      const userMsg: Message = { id: generateId(), role: "user", content: trimmed };
      const assistantMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: "",
        isStreaming: true,
        toolCalls: [],
        sources: [],
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);
      abortRef.current = new AbortController();

      try {
        const response = await fetch(`${API_BASE}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: trimmed, session_id: sessionId }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Server error ${response.status}: ${errorText}`);
        }

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (raw === "[DONE]") break;
            if (!raw) continue;

            let event: SSEEvent;
            try { event = JSON.parse(raw); } catch { continue; }

            switch (event.type) {
              case "sources":
                updateLastAssistantMessage((msg) => ({ ...msg, sources: event.sources }));
                break;
              case "tool_start": {
                const newTool: ToolCall = {
                  tool: event.tool,
                  display_name: event.display_name,
                  input_preview: event.input_preview,
                  status: "running",
                };
                updateLastAssistantMessage((msg) => ({
                  ...msg,
                  toolCalls: [...(msg.toolCalls ?? []), newTool],
                }));
                break;
              }
              case "tool_end":
                updateLastAssistantMessage((msg) => ({
                  ...msg,
                  toolCalls: (msg.toolCalls ?? []).map((tc) =>
                    tc.tool === event.tool ? { ...tc, status: "done" } : tc
                  ),
                }));
                break;
              case "text":
                updateLastAssistantMessage((msg) => ({
                  ...msg,
                  content: msg.content + event.content,
                }));
                break;
              case "error":
                updateLastAssistantMessage((msg) => ({
                  ...msg,
                  error: event.message,
                  isStreaming: false,
                }));
                break;
              case "done":
                updateLastAssistantMessage((msg) => ({ ...msg, isStreaming: false }));
                onMessageSent?.();
                break;
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Connection failed.";
        updateLastAssistantMessage((msg) => ({ ...msg, error: message, isStreaming: false }));
      } finally {
        setIsLoading(false);
        updateLastAssistantMessage((msg) => ({ ...msg, isStreaming: false }));
      }
    },
    [isLoading, sessionId, token, updateLastAssistantMessage, onMessageSent]
  );

  const startNewChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setSessionId(generateId());
    setIsLoading(false);
  }, []);

  // Load a past session's messages from the sidebar
  const loadSession = useCallback(
    (sid: string, history: { role: string; content: string }[]) => {
      abortRef.current?.abort();
      setIsLoading(false);
      setSessionId(sid);
      setMessages(
        history.map((m) => ({
          id: generateId(),
          role: m.role === "human" ? "user" : "assistant",
          content: m.content,
        }))
      );
    },
    []
  );

  return { messages, isLoading, sendMessage, startNewChat, loadSession, sessionId };
}
