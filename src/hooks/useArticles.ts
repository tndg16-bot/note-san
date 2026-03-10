"use client";

import { useState, useCallback } from "react";
import type { Article } from "@/types";

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/articles");
      const data = await res.json();
      setArticles(data);
    } catch (e) {
      console.error("記事一覧の取得に失敗:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const createArticle = useCallback(async (title?: string, body?: string) => {
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title ?? "", body: body ?? "" }),
    });
    const article = await res.json();
    setArticles((prev) => [article, ...prev]);
    return article as Article;
  }, []);

  const updateArticle = useCallback(
    async (id: number, data: Partial<Article>) => {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated = await res.json();
      setArticles((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...updated } : a))
      );
      return updated as Article;
    },
    []
  );

  const deleteArticle = useCallback(async (id: number) => {
    await fetch(`/api/articles/${id}`, { method: "DELETE" });
    setArticles((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return { articles, loading, fetchArticles, createArticle, updateArticle, deleteArticle };
}
