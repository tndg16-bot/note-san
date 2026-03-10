"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import type { UIMessage } from "ai";
import type { LLMSettings } from "@/types";
import { parseArticleFromResponse } from "@/lib/llm/parse-article";
import Button from "./ui/Button";
import Spinner from "./ui/Spinner";

interface Props {
  articleId: number | null;
  llmSettings: LLMSettings;
  onArticleGenerated: (title: string, body: string) => void;
  initialMessages?: { role: "user" | "assistant"; content: string }[];
}

function getTextFromMessage(msg: UIMessage): string {
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

export default function ChatPanel({
  articleId,
  llmSettings,
  onArticleGenerated,
  initialMessages,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastParsedRef = useRef<string>("");
  const [input, setInput] = useState("");

  const initMessages: UIMessage[] | undefined = initialMessages?.length
    ? initialMessages.map((m, i) => ({
        id: `init-${i}`,
        role: m.role as "user" | "assistant",
        parts: [{ type: "text" as const, text: m.content }],
      }))
    : undefined;

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: {
          articleId,
          provider: llmSettings.provider,
          model: llmSettings.model,
          apiKey: llmSettings.apiKey,
        },
      }),
    [articleId, llmSettings.provider, llmSettings.model, llmSettings.apiKey]
  );

  const { messages, sendMessage, status, error } = useChat({
    id: articleId ? `article-${articleId}` : undefined,
    transport,
    messages: initMessages,
  });

  const isLoading = status === "streaming" || status === "submitted";

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Parse article from assistant messages
  const onArticleGeneratedRef = useRef(onArticleGenerated);
  onArticleGeneratedRef.current = onArticleGenerated;

  useEffect(() => {
    const last = messages.filter((m) => m.role === "assistant").pop();
    if (!last) return;
    const text = getTextFromMessage(last);
    if (text === lastParsedRef.current) return;

    const parsed = parseArticleFromResponse(text);
    if (parsed) {
      lastParsedRef.current = text;
      onArticleGeneratedRef.current(parsed.title, parsed.body);
    }
  }, [messages]);

  const handleSend = useCallback(() => {
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput("");
    sendMessage({ text });
  }, [input, isLoading, sendMessage]);

  if (!articleId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-center text-gray-400 text-lg px-4">
          記事を選択するとAIチャットが使えます
        </p>
      </div>
    );
  }

  const isConfigured = llmSettings.apiKey.length > 0;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-bold">AIチャット</h2>
        {!isConfigured && (
          <p className="mt-1 text-sm text-orange-600">
            ⚠ 設定画面でAPIキーを入力してください
          </p>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <p className="text-lg mb-2">💬</p>
            <p>何について記事を書きたいですか？</p>
            <p className="text-sm mt-1">AIがお手伝いします</p>
          </div>
        )}
        {messages.map((m) => {
          const text = getTextFromMessage(m);
          return (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-green-600 text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                }`}
              >
                {m.role === "assistant"
                  ? text.replace(/<article>[\s\S]*?<\/article>/g, "【記事をエディタに反映しました ✓】")
                  : text}
              </div>
            </div>
          );
        })}
        {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3">
              <Spinner />
            </div>
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700 text-sm">
            エラー: {error.message}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t px-4 py-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="メッセージを入力..."
            rows={2}
            className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            disabled={!isConfigured || isLoading}
          />
          <Button
            type="button"
            size="lg"
            disabled={!isConfigured || isLoading || !input.trim()}
            className="self-end"
            onClick={handleSend}
          >
            送信
          </Button>
        </div>
      </div>
    </div>
  );
}
