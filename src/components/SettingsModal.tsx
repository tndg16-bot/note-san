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

  useEffect(() => {
    if (open) {
      setProvider(llmSettings.provider);
      setModel(llmSettings.model);
    }
  }, [open, llmSettings]);

  const providerModels = LLM_MODELS[provider]?.models ?? [];

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider as LLMSettings["provider"]);
    const models = LLM_MODELS[newProvider]?.models;
    if (models?.[0]) setModel(models[0].id);
  };

  const handleSave = () => {
    onLLMChange({ provider, model });
    showToast("AI設定を保存しました", "success");
    onClose();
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
            <p className="text-xs text-gray-500">
              ※ APIキーは <code className="bg-gray-100 px-1 py-0.5 rounded">.env.local</code> ファイルで管理されています
            </p>
            <Button onClick={handleSave} size="md">
              保存
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
