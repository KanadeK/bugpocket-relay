import { renderIssueMarkdown } from '../../src/domain/markdown';
import { organizeReport } from '../../src/domain/organize';
import { sampleSessions } from '../../src/domain/samples';

describe('renderIssueMarkdown', () => {
  it('documents when no evidence attachments are present', () => {
    const session = { ...sampleSessions()[0], attachments: [] };
    const issue = renderIssueMarkdown(session, organizeReport(session));

    expect(issue).toContain('- No attachments captured.');
    expect(issue).toContain('does not upload data automatically');
  });
});
