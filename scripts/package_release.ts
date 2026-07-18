import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import { exportIssuePackage } from '../src/domain/exportPackage';
import { sampleSessions } from '../src/domain/samples';

const version = '0.1.0';
const slug = 'bugpocket-relay';

async function addDirectory(zip: JSZip, directory: string, prefix: string) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const zipPath = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      await addDirectory(zip, fullPath, zipPath);
    } else {
      zip.file(zipPath, await readFile(fullPath));
    }
  }
}

async function main() {
  const releaseDir = path.join(process.cwd(), 'dist-release');
  await rm(releaseDir, { recursive: true, force: true });
  await mkdir(releaseDir, { recursive: true });

  const demoZip = new JSZip();
  for (const session of sampleSessions()) {
    const pkg = await exportIssuePackage(session);
    demoZip.file(`${session.id}/issue.md`, pkg.issueMarkdown);
    demoZip.file(`${session.id}/manifest.json`, pkg.manifestJson);
    demoZip.file(`${session.id}/package.zip`, pkg.zipBytes);
  }
  const demoBytes = await demoZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const demoName = `${slug}-v${version}-demo.zip`;
  await writeFile(path.join(releaseDir, demoName), demoBytes);

  const webDir = path.join(process.cwd(), 'dist');
  const webZip = new JSZip();
  await addDirectory(webZip, webDir, `${slug}-web`);
  const webBytes = await webZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const webName = `${slug}-v${version}-web.zip`;
  await writeFile(path.join(releaseDir, webName), webBytes);

  const sums = [
    `${createHash('sha256').update(demoBytes).digest('hex')}  ${demoName}`,
    `${createHash('sha256').update(webBytes).digest('hex')}  ${webName}`
  ].join('\n');
  await writeFile(path.join(releaseDir, 'SHA256SUMS.txt'), `${sums}\n`);
  console.log(`Release assets written to ${releaseDir}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
