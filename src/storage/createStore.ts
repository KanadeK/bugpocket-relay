import { WebSessionStore } from './webStore';
import { SessionStore } from './sessionStore';
import { MemorySessionStore } from './memoryStore';

export function createDefaultStore(): SessionStore {
  if (typeof globalThis.localStorage !== 'undefined') {
    return new WebSessionStore();
  }
  return new MemorySessionStore();
}
