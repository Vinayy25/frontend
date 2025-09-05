// Simple in-memory session store for development
// In production, you'd want to use Redis, Database, or another persistent store

import type { AnswerData } from "./api";

interface SessionData {
  session_id: string;
  initial_answers?: {
    answers: Record<string, AnswerData>;
  };
  followup_answers?: {
    answers: Record<string, AnswerData>;
  };
  created_at: Date;
}

const sessions = new Map<string, SessionData>();

export class SessionStore {
  static put(sessionId: string, data: Partial<SessionData>): void {
    const existing = sessions.get(sessionId) || {
      session_id: sessionId,
      created_at: new Date(),
    };

    sessions.set(sessionId, { ...existing, ...data });
  }

  static get(sessionId: string): SessionData | null {
    return sessions.get(sessionId) || null;
  }

  static exists(sessionId: string): boolean {
    return sessions.has(sessionId);
  }

  static delete(sessionId: string): void {
    sessions.delete(sessionId);
  }

  // Clean up old sessions (older than 24 hours)
  static cleanup(): void {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    for (const [sessionId, data] of sessions.entries()) {
      if (data.created_at < oneDayAgo) {
        sessions.delete(sessionId);
      }
    }
  }
}

// Run cleanup every hour
setInterval(() => {
  SessionStore.cleanup();
}, 60 * 60 * 1000);
