import { BugSession } from '../domain/types';
import { SessionStore } from './sessionStore';

export class MemorySessionStore implements SessionStore {
  private readonly sessions = new Map<string, BugSession>();

  async init(): Promise<void> {
    return Promise.resolve();
  }

  async save(session: BugSession): Promise<void> {
    this.sessions.set(session.id, session);
  }

  async list(): Promise<BugSession[]> {
    return [...this.sessions.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<BugSession | null> {
    return this.sessions.get(id) ?? null;
  }

  async remove(id: string): Promise<void> {
    this.sessions.delete(id);
  }
}
