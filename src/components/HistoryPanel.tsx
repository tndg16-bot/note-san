"use client";

import type { Article } from "@/types";
import Button from "./ui/Button";

interface Props {
  articles: Article[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
}

export default function HistoryPanel({
  articles,
  selectedId,
  onSelect,
  onNew,
  onDelete,
}: Props) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-lg font-bold">編集履歴</h2>
        <Button size="sm" onClick={onNew}>
          ＋ 新規作成
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {articles.length === 0 && (
          <p className="px-4 py-8 text-center text-gray-400">
            記事がまだありません
          </p>
        )}
        {articles.map((article) => (
          <div
            key={article.id}
            className={`cursor-pointer border-b px-4 py-3 transition-colors hover:bg-green-50 ${
              selectedId === article.id ? "bg-green-50 border-l-4 border-l-green-600" : ""
            }`}
            onClick={() => onSelect(article.id)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {article.title || "（無題）"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {new Date(article.updatedAt).toLocaleDateString("ja-JP")}
                  {article.status === "posted" && (
                    <span className="ml-2 inline-block rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-700">
                      投稿済み
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("この記事を削除しますか？")) {
                    onDelete(article.id);
                  }
                }}
                className="shrink-0 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
                aria-label="削除"
              >
                🗑
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
