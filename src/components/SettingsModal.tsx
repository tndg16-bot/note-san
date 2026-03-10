"use client";

import { useState, useEffect } from "react";
import type { LLMSettings } from "@/types";
import { LLM_MODELS } from "@/types";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { showToast } from "./ui/Toast";

interface Props {
  open: boolean;
  onClose: () => void;
  llmSettings: LLMSettings;
  onLLMChange: (settings: LLMSettings) => void;
}

export default function SettingsModal({
  open,
  onClose,
  llmSettings,
  onLLMChange,
}: Props) {
  const [provider, setProvider] = useState(llmSettings.provider);
  const [model, setModel] = useState(llmSettings.model);
  const [apiKey, setApiKey] = useState(llmSettings.apiKey);
  const [noteEmail, setNoteEmail] = useState("");
  const [notePassword, setNotePassword] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setProvider(llmSettings.provider);
      setModel(llmSettings.model);
      setApiKey(llmSettings.apiKey);
      // Load note.com settings from server
      fetch("/api/settings")
        .then((r) => r.json())
        .then((data) => {
          setNoteEmail(data.noteEmail ?? "");
          setNotePassword(data.notePassword ?? "");
        })
        .catch(() => {});
    }
  }, [open, llmSettings]);

  const providerModels = LLM_MODELS[provider]?.models ?? [];

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider as LLMSettings["provider"]);
    const models = LLM_MODELS[newProvider]?.models;
    if (models?.[0]) setModel(models[0].id);
  };

  const handleSaveLLM = () => {
    onLLMChange({ provider, model, apiKey });
    showToast("LLM設定を保存しました", "success");
  };

  const handleSaveNote = async () => {
    setNoteLoading(true);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteEmail, notePassword }),
      });
      showToast("note.com設定を保存しました", "success");
    } catch {
      showToast("保存に失敗しました", "error");
    } finally {
      setNoteLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="設定">
      <div className="space-y-6">
        {/* LLM Settings */}
        <div>
          <h3 className="text-lg font-bold mb-3">AI（LLM）設定</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                プロバイダー
              </label>
              <select
                value={provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base"
              >
                {Object.entries(LLM_MODELS).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                モデル
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base"
              >
                {providerModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                APIキー
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base"
              />
              <p className="mt-1 text-xs text-gray-500">
                ※ APIキーはブラウザにのみ保存され、サーバーには保存されません
              </p>
            </div>
            <Button onClick={handleSaveLLM} size="md">
              AI設定を保存
            </Button>
          </div>
        </div>

        <hr />

        {/* note.com Settings */}
        <div>
          <h3 className="text-lg font-bold mb-3">note.com 連携設定</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                メールアドレス
              </label>
              <input
                type="email"
                value={noteEmail}
                onChange={(e) => setNoteEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                パスワード
              </label>
              <input
                type="password"
                value={notePassword}
                onChange={(e) => setNotePassword(e.target.value)}
                placeholder="パスワード"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base"
              />
            </div>
            <p className="text-xs text-gray-500">
              ※ note.comの認証情報はサーバーのローカルDBに保存されます
            </p>
            <Button onClick={handleSaveNote} disabled={noteLoading} size="md">
              {noteLoading ? "保存中..." : "note.com設定を保存"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
