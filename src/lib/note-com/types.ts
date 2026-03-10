export interface NoteSession {
  cookies: string;
  userId: string;
}

export interface NoteArticle {
  key: string;
  id: number;
  name: string;
  body: string;
  status: string;
  publishAt: string | null;
}

export interface NotePublishResult {
  success: boolean;
  noteUrl?: string;
  noteKey?: string;
  error?: string;
}
