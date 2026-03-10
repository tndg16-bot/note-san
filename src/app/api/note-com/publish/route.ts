import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { publishToNote } from "@/lib/note-com/client";
import { marked } from "marked";

export async function POST(req: Request) {
  const { articleId } = await req.json();

  if (!articleId) {
    return NextResponse.json({ error: "記事IDが指定されていません" }, { status: 400 });
  }

  const article = await prisma.article.findUnique({
    where: { id: Number(articleId) },
  });

  if (!article) {
    return NextResponse.json({ error: "記事が見つかりません" }, { status: 404 });
  }

  if (!article.title.trim()) {
    return NextResponse.json({ error: "タイトルを入力してください" }, { status: 400 });
  }

  if (!article.body.trim()) {
    return NextResponse.json({ error: "本文を入力してください" }, { status: 400 });
  }

  // Get note.com credentials
  const settings = await prisma.serverSettings.findUnique({ where: { id: 1 } });

  if (!settings?.noteEmail || !settings?.notePassword) {
    return NextResponse.json(
      { error: "note.comの認証情報が設定されていません。設定画面で入力してください。" },
      { status: 400 }
    );
  }

  // Convert Markdown to HTML
  const bodyHtml = await marked(article.body);

  const result = await publishToNote(
    settings.noteEmail,
    settings.notePassword,
    article.title,
    bodyHtml
  );

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  // Update article with note.com info
  await prisma.article.update({
    where: { id: article.id },
    data: {
      status: "posted",
      noteUrl: result.noteUrl,
      noteKey: result.noteKey,
    },
  });

  return NextResponse.json({
    success: true,
    noteUrl: result.noteUrl,
  });
}
