import env from '../../config/env.js';
import ApiError from '../../utils/ApiError.js';
import judge0Runner from './judge0.runner.js';

export const isCodeRunnerConfigured = () => Boolean(env.judge0Url && env.judge0ApiKey);

export async function runCode(sourceCode, language, stdin) {
  if (!isCodeRunnerConfigured()) throw new ApiError(503, 'Code runner not configured');
  return judge0Runner.run({ sourceCode, language, stdin });
}
