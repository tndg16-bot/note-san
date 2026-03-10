import { streamText } from "ai";
import { createLLM } from "@/lib/llm/provider";
import { SYSTEM_PROMPT } from "@/lib/llm/system-prompt";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const { messages, articleId, provider, model, apiKey } = await req.json();

  if (!provider || !model || !apiKey) {
    return new Response(
      JSON.stringify({ error: "LLM設定が未入力です。設定画面でAPIキーを入力してください。" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  let llm;
  try {
    llm = createLLM(provider, model, apiKey);
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "LLM初期化エラー" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Save user message to DB
  const lastUserMessage = messages[messages.length - 1];
  if (articleId && lastUserMessage?.role === "user") {
    await prisma.chatHistory.create({
      data: {
        articleId: Number(articleId),
        role: "user",
        content: typeof lastUserMessage.content === "string"
          ? lastUserMessage.content
          : JSON.stringify(lastUserMessage.content),
      },
    });
  }

  const result = streamText({
    model: llm,
    system: SYSTEM_PROMPT,
    messages: messages.map((m: { role: string; content: string | { type: string; text: string }[] }) => ({
      role: m.role,
      content: typeof m.content === "string"
        ? m.content
        : m.content.map((p: { type: string; text: string }) => p.text).join(""),
    })),
    onFinish: async ({ text }) => {
      if (articleId) {
        await prisma.chatHistory.create({
          data: {
            articleId: Number(articleId),
            role: "assistant",
            content: text,
          },
        });
      }
    },
  });

  return result.toUIMessageStreamResponse();
}
