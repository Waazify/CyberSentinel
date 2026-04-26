"use client";

import { useState, useCallback, useEffect } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Session {
  session_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export function useSessions(token: string | null) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/sessions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setSessions(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  const deleteSession = useCallback(async (sessionId: string) => {
    if (!token) return;
    await fetch(`${API_BASE}/api/sessions/${sessionId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
  }, [token]);

  const loadMessages = useCallback(async (sessionId: string) => {
    if (!token) return [];
    const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    return await res.json() as { role: string; content: string; created_at: string }[];
  }, [token]);

  useEffect(() => { refresh(); }, [refresh]);

  return { sessions, loading, refresh, deleteSession, loadMessages };
}
