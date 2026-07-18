import JSZip from 'jszip';
import { exportIssuePackage } from '../../src/domain/exportPackage';
import { sampleSessions } from '../../src/domain/samples';

describe('exportIssuePackage', () => {
  it('creates a ZIP with issue markdown, manifest, and attachments', async () => {
    const pkg = await exportIssuePackage(sampleSessions()[0]);
    const zip = await JSZip.loadAsync(pkg.zipBytes);
    const issue = await zip.file('issue.md')?.async('string');
    const manifestText = await zip.file('manifest.json')?.async('string');

    expect(issue).toContain('## Steps to Reproduce');
    expect(issue).toContain('Login failure after biometric retry');
    expect(manifestText).toBeTruthy();
    const manifest = JSON.parse(manifestText ?? '{}') as {
      schemaVersion: number;
      session: { attachmentCount: number };
      attachments: { redactionCount: number }[];
    };
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.session.attachmentCount).toBe(2);
    expect(manifest.attachments.some((attachment) => attachment.redactionCount === 1)).toBe(true);
    expect(Object.keys(zip.files).some((name) => name.startsWith('attachments/'))).toBe(true);
    expect(pkg.checksumSha256).toMatch(/^[a-f0-9]{64}$/);
  }, 15_000);

  it('rejects invalid sessions instead of exporting malformed evidence', async () => {
    const invalid = { ...sampleSessions()[0], title: '' };

    await expect(exportIssuePackage(invalid)).rejects.toThrow();
  });
});
