export interface ParsedArticle {
  title: string;
  body: string;
}

export function parseArticleFromResponse(text: string): ParsedArticle | null {
  const articleMatch = text.match(
    /<article>\s*<title>([\s\S]*?)<\/title>\s*<body>([\s\S]*?)<\/body>\s*<\/article>/
  );

  if (!articleMatch) return null;

  return {
    title: articleMatch[1].trim(),
    body: articleMatch[2].trim(),
  };
}
