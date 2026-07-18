import JSZip from 'jszip';
import { organizeReport } from './organize';
import { renderIssueMarkdown } from './markdown';
import { assertNoSecrets } from './secretScan';
import { BugSession, ExportedPackage, bugSessionSchema } from './types';

const zipDate = new Date('2026-01-01T00:00:00.000Z');

export async function exportIssuePackage(sessionInput: BugSession): Promise<ExportedPackage> {
  const session = bugSessionSchema.parse(sessionInput);
  const report = session.report ?? organizeReport(session);
  const issueMarkdown = renderIssueMarkdown(session, report);
  const manifest = {
    schemaVersion: 1,
    exportedAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
    session: {
      id: session.id,
      title: session.title,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      device: session.device,
      noteCount: session.notes.length,
      attachmentCount: session.attachments.length
    },
    report,
    attachments: session.attachments.map((attachment) => ({
      id: attachment.id,
      kind: attachment.kind,
      filename: attachment.filename,
      mimeType: attachment.mimeType,
      sizeBytes: attachment.bytes.byteLength,
      redactionCount: attachment.redactions.length
    }))
  };
  const manifestJson = JSON.stringify(manifest, null, 2);
  assertNoSecrets(`${issueMarkdown}\n${manifestJson}`);

  const zip = new JSZip();
  zip.file('issue.md', issueMarkdown, { date: zipDate });
  zip.file('manifest.json', manifestJson, { date: zipDate });
  for (const attachment of session.attachments) {
    zip.file(`attachments/${attachment.filename}`, attachment.bytes, {
      date: zipDate,
      createFolders: false
    });
  }
  const zipBytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const checksumSha256 = await sha256Hex(zipBytes);
  return { issueMarkdown, manifestJson, zipBytes, checksumSha256 };
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  const crypto = await import('node:crypto');
  return crypto.createHash('sha256').update(bytes).digest('hex');
}
