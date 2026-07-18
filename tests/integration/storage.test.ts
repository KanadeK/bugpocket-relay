import { sampleSessions } from '../../src/domain/samples';
import { MemorySessionStore } from '../../src/storage/memoryStore';
import { deserializeSession, serializeSession } from '../../src/storage/sessionStore';

describe('session stores', () => {
  it('persists, lists, reads, and removes sessions', async () => {
    const store = new MemorySessionStore();
    const session = sampleSessions()[0];

    await store.init();
    await store.save(session);
    expect(await store.get(session.id)).toEqual(session);
    expect(await store.list()).toHaveLength(1);
    await store.remove(session.id);
    expect(await store.get(session.id)).toBeNull();
  });

  it('round-trips Uint8Array attachment bytes through JSON serialization', () => {
    const session = sampleSessions()[0];
    const restored = deserializeSession(serializeSession(session));

    expect(restored.attachments[0].bytes).toBeInstanceOf(Uint8Array);
    expect(restored.attachments[0].bytes.byteLength).toBe(session.attachments[0].bytes.byteLength);
  });
});
