import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import prettier from 'prettier';
import { exportIssuePackage } from '../src/domain/exportPackage';
import { sampleSessions } from '../src/domain/samples';

async function main() {
  const outputDir = path.join(process.cwd(), 'examples', 'demo-output');
  await mkdir(outputDir, { recursive: true });
  const sessions = sampleSessions();
  const manifest = JSON.stringify(
    sessions.map((session) => ({
      id: session.id,
      title: session.title,
      notes: session.notes.length,
      attachments: session.attachments.length
    })),
    null,
    2
  );
  await writeFile(
    path.join(outputDir, 'sessions.manifest.json'),
    await prettier.format(manifest, { parser: 'json' })
  );
  for (const session of sessions) {
    const pkg = await exportIssuePackage(session);
    await writeFile(
      path.join(outputDir, `${session.id}.issue.md`),
      await prettier.format(pkg.issueMarkdown, { parser: 'markdown' })
    );
    await writeFile(path.join(outputDir, `${session.id}.zip`), pkg.zipBytes);
  }
  console.log(`Demo evidence packages written to ${outputDir}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
