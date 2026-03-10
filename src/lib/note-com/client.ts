import type { NotePublishResult, NoteSession } from "./types";

const NOTE_BASE = "https://note.com";
const NOTE_API = "https://note.com/api";

export async function noteLogin(
  email: string,
  password: string
): Promise<NoteSession> {
  const res = await fetch(`${NOTE_API}/v3/sessions/sign_in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      login: email,
      password: password,
    }),
    redirect: "manual",
  });

  if (!res.ok && res.status !== 302) {
    const text = await res.text().catch(() => "");
    throw new Error(`note.comログインに失敗しました（${res.status}）: ${text}`);
  }

  const setCookies = res.headers.getSetCookie?.() ?? [];
  const cookies = setCookies
    .map((c) => c.split(";")[0])
    .join("; ");

  if (!cookies) {
    throw new Error("note.comからCookieを取得できませんでした");
  }

  const data = await res.json().catch(() => null);
  const userId = data?.data?.user_id ?? data?.data?.id ?? "unknown";

  return { cookies, userId: String(userId) };
}

export async function noteCreateDraft(
  session: NoteSession,
  title: string,
  bodyHtml: string
): Promise<{ key: string }> {
  const res = await fetch(`${NOTE_API}/v1/text_notes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: session.cookies,
    },
    body: JSON.stringify({
      note: {
        name: title,
        body: bodyHtml,
        status: "draft",
        price: 0,
        can_read: "anyone",
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`下書き作成に失敗しました（${res.status}）: ${text}`);
  }

  const data = await res.json();
  const key = data?.data?.key ?? data?.data?.note?.key;
  if (!key) {
    throw new Error("下書きのキーを取得できませんでした");
  }

  return { key };
}

export async function notePublish(
  session: NoteSession,
  noteKey: string
): Promise<void> {
  const res = await fetch(`${NOTE_API}/v1/text_notes/${noteKey}/publish`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Cookie: session.cookies,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`記事の公開に失敗しました（${res.status}）: ${text}`);
  }
}

export async function publishToNote(
  email: string,
  password: string,
  title: string,
  bodyHtml: string
): Promise<NotePublishResult> {
  try {
    const session = await noteLogin(email, password);
    const { key } = await noteCreateDraft(session, title, bodyHtml);
    await notePublish(session, key);

    return {
      success: true,
      noteUrl: `${NOTE_BASE}/n/${key}`,
      noteKey: key,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "投稿に失敗しました",
    };
  }
}
