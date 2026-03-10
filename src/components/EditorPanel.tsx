"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { marked } from "marked";
import Button from "./ui/Button";
import Spinner from "./ui/Spinner";
import { showToast } from "./ui/Toast";

interface Props {
  articleId: number | null;
  title: string;
  body: string;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
  onSave: () => Promise<void>;
  onDownload: () => void;
  onCopy: () => void;
}

function countChars(text: string): number {
  return text.replace(/\s/g, "").length;
}

export default function EditorPanel({
  articleId,
  title,
  body,
  onTitleChange,
  onBodyChange,
  onSave,
  onDownload,
  onCopy,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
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

  const previewHtml = useMemo(() => {
    if (!previewMode) return "";
    return marked(body || "", { async: false }) as string;
  }, [previewMode, body]);

  const charCount = useMemo(() => countChars(title + body), [title, body]);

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
        <Button size="sm" variant="secondary" onClick={onCopy}>
          コピー
        </Button>
        <Button size="sm" variant="secondary" onClick={onDownload}>
          ダウンロード
        </Button>
        <Button
          size="sm"
          variant={previewMode ? "primary" : "ghost"}
          onClick={() => setPreviewMode(!previewMode)}
        >
          {previewMode ? "編集に戻る" : "プレビュー"}
        </Button>
        <span className="ml-auto text-sm text-gray-400">
          {charCount.toLocaleString()} 文字
          {saving && " ・ 保存中..."}
        </span>
      </div>

      {previewMode ? (
        /* Markdown Preview */
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <h1 className="text-2xl font-bold mb-4">{title || "（無題）"}</h1>
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </div>
      ) : (
        <>
          {/* Title */}
          <input
            type="text"
            placeholder="タイトルを入力"
            value={title}
            onChange={(e) => {
              onTitleChange(e.target.value);
              debouncedSave();
            }}
            className="border-b px-5 py-4 text-2xl font-bold outline-none placeholder:text-gray-300 focus:border-b-green-500"
          />

          {/* Body */}
          <textarea
            placeholder="本文を入力（Markdown対応）&#10;&#10;チャットでAIに記事を書いてもらうこともできます →"
            value={body}
            onChange={(e) => {
              onBodyChange(e.target.value);
              debouncedSave();
            }}
            className="flex-1 resize-none px-5 py-4 text-lg leading-relaxed outline-none placeholder:text-gray-300 font-mono"
          />
        </>
      )}
    </div>
  );
}
