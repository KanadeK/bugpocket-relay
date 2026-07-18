import * as SQLite from 'expo-sqlite';
import { BugSession } from '../domain/types';
import { deserializeSession, serializeSession, SessionStore } from './sessionStore';

interface Row {
  id: string;
  updated_at: string;
  payload: string;
}

export class SQLiteSessionStore implements SessionStore {
  private db: SQLite.SQLiteDatabase | null = null;

  async init(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync('bugpocket-relay.db');
    await this.db.execAsync(
      'CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY NOT NULL, updated_at TEXT NOT NULL, payload TEXT NOT NULL)'
    );
  }

  async save(session: BugSession): Promise<void> {
    const db = this.requireDb();
    await db.runAsync(
      'INSERT OR REPLACE INTO sessions (id, updated_at, payload) VALUES (?, ?, ?)',
      session.id,
      session.updatedAt,
      serializeSession(session)
    );
  }

  async list(): Promise<BugSession[]> {
    const rows = await this.requireDb().getAllAsync<Row>(
      'SELECT id, updated_at, payload FROM sessions ORDER BY updated_at DESC'
    );
    return rows.map((row) => deserializeSession(row.payload));
  }

  async get(id: string): Promise<BugSession | null> {
    const row = await this.requireDb().getFirstAsync<Row>(
      'SELECT id, updated_at, payload FROM sessions WHERE id = ?',
      id
    );
    return row ? deserializeSession(row.payload) : null;
  }

  async remove(id: string): Promise<void> {
    await this.requireDb().runAsync('DELETE FROM sessions WHERE id = ?', id);
  }

  private requireDb(): SQLite.SQLiteDatabase {
    if (!this.db) {
      throw new Error('SQLiteSessionStore.init() must be called before use.');
    }
    return this.db;
  }
}
