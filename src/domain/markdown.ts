import { BugSession, OrganizedReport } from './types';

function list(items: string[]): string {
  return items.map((item, index) => `${index + 1}. ${item}`).join('\n');
}

export function renderIssueMarkdown(session: BugSession, report: OrganizedReport): string {
  const attachments = session.attachments
    .map((attachment) => {
      const redacted = attachment.redactions.length > 0 ? 'redacted' : 'original';
      return `- ${attachment.filename} (${attachment.kind}, ${redacted})`;
    })
    .join('\n');

  return [
    `# ${session.title}`,
    '',
    '## Summary',
    report.summary,
    '',
    '## Steps to Reproduce',
    list(report.stepsToReproduce),
    '',
    '## Expected Result',
    report.expectedResult,
    '',
    '## Actual Result',
    report.actualResult,
    '',
    '## Environment',
    report.environment.map((item) => `- ${item}`).join('\n'),
    '',
    '## Evidence Attachments',
    attachments || '- No attachments captured.',
    '',
    '## Privacy Boundary',
    'BugPocket Relay exports a local evidence package only. It does not upload data automatically.'
  ].join('\n');
}
