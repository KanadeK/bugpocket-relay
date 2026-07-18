import { spawnSync } from 'node:child_process';

const commands: [string, string[]][] = [
  ['npm', ['run', 'lint']],
  ['npm', ['run', 'format:check']],
  ['npm', ['run', 'typecheck']],
  ['npm', ['run', 'test:coverage']],
  ['npm', ['run', 'test:e2e']],
  ['npm', ['run', 'build']]
];

for (const [command, args] of commands) {
  const executable = command === 'npm' && process.env.npm_execpath ? process.execPath : command;
  const executableArgs =
    command === 'npm' && process.env.npm_execpath ? [process.env.npm_execpath, ...args] : args;
  const result = spawnSync(executable, executableArgs, { stdio: 'inherit' });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
