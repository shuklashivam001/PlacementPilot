import test from 'node:test';
import assert from 'node:assert/strict';
import { compareOutput, evaluateTestCases, normalizeOutput } from '../src/utils/codeVerdict.js';

test('verdict comparison trims edge whitespace and normalizes line endings', () => {
  assert.equal(normalizeOutput('  1 2\r\n'), '1 2');
  assert.equal(compareOutput('yes\r\n', 'yes\n'), true);
  assert.equal(compareOutput('one two', 'two one'), false);
});

test('case evaluator uses the injected mocked runner and records verdicts', async () => {
  const cases = [
    { input: '1\n', expectedOutput: '2\n' },
    { input: '2\n', expectedOutput: '3\n' },
  ];
  const calls = [];
  const mockedRunner = async (_source, language, stdin) => {
    calls.push({ language, stdin });
    return { output: stdin === '1\n' ? '2\r\n' : '0\n', status: 'Accepted', timeMs: 4, memoryKb: 1024, error: null };
  };
  const results = await evaluateTestCases(cases, 'source', 'python', mockedRunner);
  assert.equal(calls.length, 2);
  assert.deepEqual(results.map((result) => result.passed), [true, false]);
  assert.equal(results[1].status, 'Wrong Answer');
});
