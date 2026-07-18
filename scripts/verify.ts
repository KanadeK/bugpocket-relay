import { spawnSync } from 'node:child_process';

const commands: [string, string[]][] = [
  ['npm', ['run', 'lint']],
  ['npm', ['run', 'format:check']],
  ['npm', ['run', 'typecheck']],
  ['npm', ['run', 'test:coverage']],
  ['npm', ['run', 'test:e2e']],
  ['npm', ['run', 'build']]
];

function executable(command: string): string {
  return process.platform === 'win32' ? `${command}.cmd` : command;
}

for (const [command, args] of commands) {
  const result = spawnSync(executable(command), args, { stdio: 'inherit' });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
