"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Button from "./ui/Button";
import Spinner from "./ui/Spinner";
import { showToast } from "./ui/Toast";

interface Props {
  articleId: number | null;
  title: string;
  body: string;
  status: string;
  noteUrl: string | null;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
  onSave: () => Promise<void>;
  onPublish: () => void;
  onDownload: () => void;
}

export default function EditorPanel({
  articleId,
  title,
  body,
  status,
  noteUrl,
  onTitleChange,
  onBodyChange,
  onSave,
  onPublish,
  onDownload,
}: Props) {
  const [saving, setSaving] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Auto-save debounce
  const debouncedSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      if (!articleId) return;
      setSaving(true);
      try {
        await onSave();
      } finally {
        setSaving(false);
      }
    }, 1500);
  }, [articleId, onSave]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleManualSave = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaving(true);
    try {
      await onSave();
      showToast("保存しました", "success");
    } finally {
      setSaving(false);
    }
  };

  if (!articleId) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-400">
          <p className="text-2xl mb-2">📝</p>
          <p className="text-lg">左の「新規作成」ボタンで記事を作成するか、</p>
          <p className="text-lg">既存の記事を選択してください</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <Button size="sm" onClick={handleManualSave} disabled={saving}>
          {saving ? <Spinner className="mr-1" /> : null}
          保存
        </Button>
        <Button size="sm" variant="secondary" onClick={onDownload}>
          ダウンロード
        </Button>
        <Button
          size="sm"
          variant={status === "posted" ? "secondary" : "primary"}
          onClick={onPublish}
          disabled={status === "posted"}
        >
          {status === "posted" ? "投稿済み" : "note.comに投稿"}
        </Button>
        {noteUrl && (
          <a
            href={noteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-sm text-green-600 hover:underline"
          >
            note.comで見る →
          </a>
        )}
        {saving && (
          <span className="ml-auto text-sm text-gray-400">保存中...</span>
        )}
      </div>

      {/* Title */}
      <div className="flex items-center border-b">
        <input
          type="text"
          placeholder="タイトルを入力"
          value={title}
          onChange={(e) => {
            onTitleChange(e.target.value);
            debouncedSave();
          }}
          className="flex-1 px-5 py-4 text-2xl font-bold outline-none placeholder:text-gray-300 focus:border-b-green-500"
        />
        {title && (
          <button
            onClick={() => {
              navigator.clipboard.writeText(title);
              showToast("タイトルをコピーしました", "success");
            }}
            className="shrink-0 mr-3 rounded px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            title="タイトルをコピー"
          >
            コピー
          </button>
        )}
      </div>

      {/* Body */}
      <div className="relative flex-1 flex flex-col">
        <textarea
          placeholder="本文を入力（Markdown対応）&#10;&#10;チャットでAIに記事を書いてもらうこともできます →"
          value={body}
          onChange={(e) => {
            onBodyChange(e.target.value);
            debouncedSave();
          }}
          className="flex-1 resize-none px-5 py-4 text-lg leading-relaxed outline-none placeholder:text-gray-300"
        />
        {body && (
          <button
            onClick={() => {
              navigator.clipboard.writeText(body);
              showToast("本文をコピーしました", "success");
            }}
            className="absolute top-3 right-3 rounded px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            title="本文をコピー"
          >
            コピー
          </button>
        )}
      </div>
    </div>
  );
}
