import { SQLiteSessionStore } from './sqliteStore';
import { SessionStore } from './sessionStore';

export function createDefaultStore(): SessionStore {
  return new SQLiteSessionStore();
}
