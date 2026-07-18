import { BugSession } from '../domain/types';
import { deserializeSession, serializeSession, SessionStore } from './sessionStore';

const indexKey = 'bugpocket-relay:index';
const sessionKey = (id: string): string => `bugpocket-relay:session:${id}`;

export class WebSessionStore implements SessionStore {
  async init(): Promise<void> {
    if (!globalThis.localStorage.getItem(indexKey)) {
      globalThis.localStorage.setItem(indexKey, JSON.stringify([]));
    }
  }

  async save(session: BugSession): Promise<void> {
    const ids = this.readIndex();
    if (!ids.includes(session.id)) {
      ids.push(session.id);
      globalThis.localStorage.setItem(indexKey, JSON.stringify(ids));
    }
    globalThis.localStorage.setItem(sessionKey(session.id), serializeSession(session));
  }

  async list(): Promise<BugSession[]> {
    const sessions = this.readIndex()
      .map((id) => globalThis.localStorage.getItem(sessionKey(id)))
      .filter((value): value is string => Boolean(value))
      .map(deserializeSession);
    return sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<BugSession | null> {
    const value = globalThis.localStorage.getItem(sessionKey(id));
    return value ? deserializeSession(value) : null;
  }

  async remove(id: string): Promise<void> {
    const ids = this.readIndex().filter((candidate) => candidate !== id);
    globalThis.localStorage.setItem(indexKey, JSON.stringify(ids));
    globalThis.localStorage.removeItem(sessionKey(id));
  }

  private readIndex(): string[] {
    const raw = globalThis.localStorage.getItem(indexKey);
    return raw ? (JSON.parse(raw) as string[]) : [];
  }
}
