import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const headed = process.argv.includes('--headed');

const result = spawnSync(
  process.execPath,
  [
    '--import',
    'tsx',
    'node_modules/@cucumber/cucumber/bin/cucumber.js',
    '--config',
    'cucumber.mjs',
  ],
  {
    cwd: root,
    stdio: 'inherit',
    env: {
      ...process.env,
      ...(headed ? { HEADED: '1' } : {}),
    },
  },
);

process.exit(result.status ?? 1);
