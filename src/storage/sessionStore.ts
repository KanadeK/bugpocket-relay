import { BugSession } from '../domain/types';

export interface SessionStore {
  init(): Promise<void>;
  save(session: BugSession): Promise<void>;
  list(): Promise<BugSession[]>;
  get(id: string): Promise<BugSession | null>;
  remove(id: string): Promise<void>;
}

export function serializeSession(session: BugSession): string {
  return JSON.stringify(session, (_key, value: unknown) => {
    if (value instanceof Uint8Array) {
      return { __type: 'Uint8Array', data: Array.from(value) };
    }
    return value;
  });
}

export function deserializeSession(text: string): BugSession {
  return JSON.parse(text, (_key, value: unknown) => {
    if (
      value &&
      typeof value === 'object' &&
      '__type' in value &&
      value.__type === 'Uint8Array' &&
      'data' in value &&
      Array.isArray(value.data)
    ) {
      return Uint8Array.from(value.data);
    }
    return value;
  }) as BugSession;
}
