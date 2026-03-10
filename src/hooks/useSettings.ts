"use client";

import { useState, useEffect, useCallback } from "react";
import type { LLMSettings } from "@/types";

const LLM_SETTINGS_KEY = "note-san-llm-settings";

const DEFAULT_LLM: LLMSettings = {
  provider: "anthropic",
  model: "claude-sonnet-4-20250514",
  apiKey: "",
};

export function useSettings() {
  const [llmSettings, setLLMSettingsState] = useState<LLMSettings>(DEFAULT_LLM);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LLM_SETTINGS_KEY);
      if (stored) {
        setLLMSettingsState(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  const setLLMSettings = useCallback((settings: LLMSettings) => {
    setLLMSettingsState(settings);
    localStorage.setItem(LLM_SETTINGS_KEY, JSON.stringify(settings));
  }, []);

  return { llmSettings, setLLMSettings, loaded };
}
