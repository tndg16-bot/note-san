export interface Article {
  id: number;
  title: string;
  body: string;
  status: "draft" | "posted";
  noteUrl: string | null;
  noteKey: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  articleId: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface LLMSettings {
  provider: "anthropic" | "openai" | "xai";
  model: string;
  apiKey: string;
}

export interface NoteComSettings {
  noteEmail: string;
  notePassword: string;
}

export const LLM_MODELS: Record<string, { label: string; models: { id: string; label: string }[] }> = {
  anthropic: {
    label: "Anthropic (Claude)",
    models: [
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
    ],
  },
  openai: {
    label: "OpenAI",
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o mini" },
    ],
  },
  xai: {
    label: "xAI (Grok)",
    models: [
      { id: "grok-3-mini", label: "Grok 3 Mini" },
      { id: "grok-3", label: "Grok 3" },
    ],
  },
};
