export function normalizeOutput(value) {
  return String(value ?? '').replace(/\r\n?/g, '\n').trim();
}

export function compareOutput(actual, expected) {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

export async function evaluateTestCases(testCases, sourceCode, language, runner) {
  const results = [];
  for (const [caseIndex, testCase] of testCases.entries()) {
    const execution = await runner(sourceCode, language, testCase.input);
    results.push({
      caseIndex,
      passed: !execution.error && execution.status === 'Accepted' && compareOutput(execution.output, testCase.expectedOutput),
      timeMs: execution.timeMs,
      memoryKb: execution.memoryKb,
      status: execution.error ? execution.status : (execution.status === 'Accepted' && compareOutput(execution.output, testCase.expectedOutput) ? 'Passed' : execution.status === 'Accepted' ? 'Wrong Answer' : execution.status),
    });
  }
  return results;
}
