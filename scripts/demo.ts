import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { exportIssuePackage } from '../src/domain/exportPackage';
import { sampleSessions } from '../src/domain/samples';

async function main() {
  const outputDir = path.join(process.cwd(), 'examples', 'demo-output');
  await mkdir(outputDir, { recursive: true });
  const sessions = sampleSessions();
  await writeFile(
    path.join(outputDir, 'sessions.manifest.json'),
    JSON.stringify(
      sessions.map((session) => ({
        id: session.id,
        title: session.title,
        notes: session.notes.length,
        attachments: session.attachments.length
      })),
      null,
      2
    )
  );
  for (const session of sessions) {
    const pkg = await exportIssuePackage(session);
    await writeFile(path.join(outputDir, `${session.id}.issue.md`), pkg.issueMarkdown);
    await writeFile(path.join(outputDir, `${session.id}.zip`), pkg.zipBytes);
  }
  console.log(`Demo evidence packages written to ${outputDir}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
