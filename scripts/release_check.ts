import { existsSync, readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function run(command: string, args: string[]): string {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) {
    fail(result.stderr || result.stdout || `${command} ${args.join(' ')} failed`);
  }
  return result.stdout.trim();
}

async function main() {
  const safeDirectory = process.cwd().replace(/\\/g, '/');
  const gitArgs = (args: string[]) => ['-c', `safe.directory=${safeDirectory}`, ...args];
  const packageJson = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  if (packageJson.version !== '0.1.0') {
    fail('package.json version must be 0.1.0');
  }
  if (!readFileSync('CHANGELOG.md', 'utf8').includes('v0.1.0')) {
    fail('CHANGELOG.md must include v0.1.0');
  }
  if (!existsSync(path.join('dist-release', 'SHA256SUMS.txt'))) {
    fail('dist-release/SHA256SUMS.txt is missing');
  }
  const assets = await readdir('dist-release');
  if (!assets.some((name) => name.endsWith('-demo.zip'))) {
    fail('demo release ZIP is missing');
  }
  const forbidden = [
    'TO' + 'DO',
    'FIX' + 'ME',
    'Not' + 'Implemented',
    'coming' + ' soon',
    'lorem' + ' ipsum'
  ];
  const grepResult = spawnSync(
    'git',
    gitArgs(['grep', '-nE', forbidden.join('|'), '--', ':!package-lock.json']),
    {
      encoding: 'utf8',
      shell: process.platform === 'win32'
    }
  );
  const grep = grepResult.status === 1 ? '' : grepResult.stdout.trim();
  if (grepResult.status !== 0 && grepResult.status !== 1) {
    fail(grepResult.stderr || 'Forbidden marker scan failed');
  }
  if (grep.length > 0) {
    fail(`Forbidden placeholder marker found:\n${grep}`);
  }
  const author = run('git', gitArgs(['log', '--format=%an <%ae>', '-1']));
  if (!author.includes('KanadeK <121669563+KanadeK@users.noreply.github.com>')) {
    fail(`Unexpected latest commit author: ${author}`);
  }
  const status = run('git', gitArgs(['status', '--short']));
  if (status.length > 0) {
    fail(`Working tree must be clean for release-check:\n${status}`);
  }
  console.log('Release check passed');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
