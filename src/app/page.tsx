"use client";

import { useEffect, useState, useCallback } from "react";
import HistoryPanel from "@/components/HistoryPanel";
import EditorPanel from "@/components/EditorPanel";
import ChatPanel from "@/components/ChatPanel";
import SettingsModal from "@/components/SettingsModal";
import { ToastContainer, showToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { useArticles } from "@/hooks/useArticles";
import { useSettings } from "@/hooks/useSettings";
import type { Article } from "@/types";

type Tab = "history" | "editor" | "chat";

export default function Home() {
  const { articles, fetchArticles, createArticle, updateArticle, deleteArticle } =
    useArticles();
  const { llmSettings, setLLMSettings, loaded } = useSettings();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("draft");
  const [noteUrl, setNoteUrl] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("editor");
  const [publishing, setPublishing] = useState(false);

  // Load articles on mount
  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // Load article details when selected
  const loadArticle = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/articles/${id}`);
      const article = await res.json();
      setSelectedId(article.id);
      setTitle(article.title);
      setBody(article.body);
      setStatus(article.status);
      setNoteUrl(article.noteUrl);
      setChatMessages(
        (article.chatMessages ?? []).map(
          (m: { role: string; content: string }) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })
        )
      );
    } catch {
      showToast("記事の読み込みに失敗しました", "error");
    }
  }, []);

  const handleNew = async () => {
    const article = await createArticle();
    setSelectedId(article.id);
    setTitle("");
    setBody("");
    setStatus("draft");
    setNoteUrl(null);
    setChatMessages([]);
    setActiveTab("chat");
  };

  const handleSave = useCallback(async () => {
    if (!selectedId) return;
    await updateArticle(selectedId, { title, body } as Partial<Article>);
  }, [selectedId, title, body, updateArticle]);

  const handleDelete = async (id: number) => {
    await deleteArticle(id);
    if (selectedId === id) {
      setSelectedId(null);
      setTitle("");
      setBody("");
      setStatus("draft");
      setNoteUrl(null);
      setChatMessages([]);
    }
  };

  const handleArticleGenerated = useCallback(
    (newTitle: string, newBody: string) => {
      setTitle(newTitle);
      setBody(newBody);
      // Auto-save
      if (selectedId) {
        updateArticle(selectedId, {
          title: newTitle,
          body: newBody,
        } as Partial<Article>);
      }
    },
    [selectedId, updateArticle]
  );

  const handlePublish = async () => {
    if (!selectedId) return;
    if (!confirm("この記事をnote.comに公開しますか？")) return;

    // Save first
    await handleSave();

    setPublishing(true);
    try {
      const res = await fetch("/api/note-com/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: selectedId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "投稿に失敗しました", "error");
        return;
      }
      setStatus("posted");
      setNoteUrl(data.noteUrl);
      showToast("note.comに投稿しました！", "success");
      fetchArticles();
    } catch {
      showToast("投稿中にエラーが発生しました", "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleDownload = () => {
    const content = `# ${title}\n\n${body}`;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "記事"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("ダウンロードしました", "success");
  };

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-400 text-lg">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b bg-white px-4 py-2 shadow-sm">
        <h1 className="text-xl font-bold text-green-700">📝 ノートさん</h1>
        <div className="flex items-center gap-2">
          {publishing && (
            <span className="text-sm text-orange-600">投稿中...</span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSettingsOpen(true)}
          >
            ⚙ 設定
          </Button>
        </div>
      </header>

      {/* Mobile tabs */}
      <div className="flex border-b lg:hidden">
        {(
          [
            ["history", "履歴"],
            ["editor", "記事"],
            ["chat", "チャット"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-center text-base font-medium transition-colors ${
              activeTab === tab
                ? "border-b-2 border-green-600 text-green-700"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* History Panel */}
        <div
          className={`w-full border-r bg-gray-50 lg:block lg:w-[20%] ${
            activeTab === "history" ? "block" : "hidden"
          }`}
        >
          <HistoryPanel
            articles={articles}
            selectedId={selectedId}
            onSelect={(id) => {
              loadArticle(id);
              setActiveTab("editor");
            }}
            onNew={handleNew}
            onDelete={handleDelete}
          />
        </div>

        {/* Editor Panel */}
        <div
          className={`w-full lg:block lg:w-[45%] ${
            activeTab === "editor" ? "block" : "hidden"
          }`}
        >
          <EditorPanel
            articleId={selectedId}
            title={title}
            body={body}
            status={status}
            noteUrl={noteUrl}
            onTitleChange={setTitle}
            onBodyChange={setBody}
            onSave={handleSave}
            onPublish={handlePublish}
            onDownload={handleDownload}
          />
        </div>

        {/* Chat Panel */}
        <div
          className={`w-full border-l lg:block lg:w-[35%] ${
            activeTab === "chat" ? "block" : "hidden"
          }`}
        >
          <ChatPanel
            key={selectedId ?? "none"}
            articleId={selectedId}
            llmSettings={llmSettings}
            onArticleGenerated={handleArticleGenerated}
            initialMessages={chatMessages}
          />
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        llmSettings={llmSettings}
        onLLMChange={setLLMSettings}
      />

      <ToastContainer />
    </div>
  );
}
