import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { scanForSecrets } from '../src/domain/secretScan';

const safeDirectory = process.cwd().replace(/\\/g, '/');
const result = spawnSync('git', ['-c', `safe.directory=${safeDirectory}`, 'ls-files'], {
  encoding: 'utf8'
});

if (result.status !== 0) {
  console.error(result.stderr);
  process.exit(result.status ?? 1);
}

const unsafe: string[] = [];
for (const file of result.stdout.split(/\r?\n/).filter(Boolean)) {
  if (/\.(png|zip|jpg|jpeg|gif|ico|lock)$/i.test(file)) {
    continue;
  }
  const scan = scanForSecrets(readFileSync(file, 'utf8'));
  if (!scan.safe) {
    unsafe.push(`${file}: ${scan.matches.join(', ')}`);
  }
}

if (unsafe.length > 0) {
  console.error(unsafe.join('\n'));
  process.exit(1);
}

console.log('No secret-like strings detected in tracked text files.');
