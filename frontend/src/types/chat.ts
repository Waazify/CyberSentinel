export interface Source {
  filename: string;
  title: string;
  relevance: number;
}

export interface ToolCall {
  tool: string;
  display_name: string;
  input_preview?: string;
  status: "running" | "done";
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  toolCalls?: ToolCall[];
  isStreaming?: boolean;
  error?: string;
}

export type SSEEvent =
  | { type: "sources"; sources: Source[] }
  | { type: "tool_start"; tool: string; display_name: string; input_preview?: string }
  | { type: "tool_end"; tool: string; display_name: string }
  | { type: "text"; content: string }
  | { type: "error"; message: string }
  | { type: "done" };
