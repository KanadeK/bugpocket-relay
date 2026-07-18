import JSZip from 'jszip';
import { addNote } from '../../src/domain/sessionBuilder';
import { fixedClock } from '../../src/domain/clock';
import { exportIssuePackage } from '../../src/domain/exportPackage';
import { sampleSessions } from '../../src/domain/samples';
import { MemorySessionStore } from '../../src/storage/memoryStore';

describe('end-to-end local evidence flow', () => {
  it('creates, updates, persists, and exports a structured package', async () => {
    const store = new MemorySessionStore();
    await store.init();
    const session = addNote(
      sampleSessions()[2],
      'voice',
      'Step 4: Reopen the conflict screen from notifications.',
      fixedClock('2026-01-06T12:00:00.000Z')
    );

    await store.save(session);
    const persisted = await store.get(session.id);
    expect(persisted?.notes.some((note) => note.kind === 'voice')).toBe(true);

    const pkg = await exportIssuePackage(persisted ?? session);
    const zip = await JSZip.loadAsync(pkg.zipBytes);
    const manifest = JSON.parse((await zip.file('manifest.json')?.async('string')) ?? '{}') as {
      session: { noteCount: number };
      report: { stepsToReproduce: string[] };
    };

    expect(manifest.session.noteCount).toBeGreaterThanOrEqual(7);
    expect(manifest.report.stepsToReproduce).toContain(
      'Reopen the conflict screen from notifications.'
    );
    expect(zip.file('issue.md')).toBeTruthy();
  });
});
