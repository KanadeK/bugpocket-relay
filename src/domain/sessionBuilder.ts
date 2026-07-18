import { Clock } from './clock';
import { stableId } from './ids';
import { Attachment, BugSession, DeviceMetadata, Note, Rectangle } from './types';

export function createSession(title: string, device: DeviceMetadata, clock: Clock): BugSession {
  const now = clock.now().toISOString();
  return {
    id: stableId('session', `${title}:${now}`),
    title,
    createdAt: now,
    updatedAt: now,
    device,
    notes: [],
    attachments: []
  };
}

export function addNote(
  session: BugSession,
  kind: Note['kind'],
  body: string,
  clock: Clock
): BugSession {
  const now = clock.now().toISOString();
  const note: Note = {
    id: stableId('note', `${session.id}:${session.notes.length}:${body}`),
    kind,
    body,
    createdAt: now
  };
  return { ...session, updatedAt: now, notes: [...session.notes, note] };
}

export function addAttachment(
  session: BugSession,
  attachment: Omit<Attachment, 'id' | 'redactions'> & { redactions?: Rectangle[] },
  clock: Clock
): BugSession {
  const now = clock.now().toISOString();
  return {
    ...session,
    updatedAt: now,
    attachments: [
      ...session.attachments,
      {
        ...attachment,
        id: stableId('att', `${session.id}:${attachment.filename}:${attachment.bytes.byteLength}`),
        redactions: attachment.redactions ?? []
      }
    ]
  };
}
