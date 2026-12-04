import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendDirectory = path.resolve(scriptDirectory, '..');
const smokeScripts = [
  'smoke-auth.mjs',
  'smoke-hardening.mjs',
  'smoke-planner.mjs',
  'smoke-assessment.mjs',
  'smoke-coding.mjs',
];
const results = [];

for (const script of smokeScripts) {
  console.log(`\n=== ${script} ===`);
  const result = spawnSync(process.execPath, [path.join(scriptDirectory, script)], {
    cwd: backendDirectory,
    stdio: 'inherit',
  });
  const passed = !result.error && result.status === 0;
  results.push({ script, passed, status: result.status, error: result.error?.name });
}

console.log('\n=== Smoke test summary ===');
for (const result of results) {
  const detail = result.error ? ` (${result.error})` : result.status === null ? ' (terminated)' : '';
  console.log(`${result.passed ? 'PASS' : 'FAIL'} ${result.script}${detail}`);
}

if (results.some((result) => !result.passed)) process.exitCode = 1;
