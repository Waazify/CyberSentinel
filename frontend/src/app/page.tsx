"use client";

import { useAuth } from "@/contexts/AuthContext";
import { ChatWindow } from "@/components/ChatWindow";
import { AuthPage } from "@/components/AuthPage";

export default function Home() {
  const { token } = useAuth();
  return token ? <ChatWindow /> : <AuthPage />;
}
