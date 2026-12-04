import env from '../../config/env.js';
import ApiError from '../../utils/ApiError.js';

// IDs are from Judge0 CE's active-language list. Override by choosing a
// compatible Judge0 CE instance; IDs are not sent from the browser.
const LANGUAGE_IDS = Object.freeze({ python: 71, java: 62, javascript: 63, cpp: 54 });
const RUN_LIMITS = Object.freeze({ cpu_time_limit: 2, cpu_extra_time: 0.5, wall_time_limit: 5, memory_limit: 128000, max_file_size: 1024 });
const TERMINAL_STATUS_IDS = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);

const headers = () => {
  const value = { 'Content-Type': 'application/json' };
  if (env.judge0HostHeader) {
    value['X-RapidAPI-Key'] = env.judge0ApiKey;
    value['X-RapidAPI-Host'] = env.judge0HostHeader;
  } else if (env.judge0AuthMode === 'sulu') {
    value.Authorization = `Bearer ${env.judge0ApiKey}`;
  } else {
    value['X-Auth-Token'] = env.judge0ApiKey;
  }
  return value;
};

async function request(url, options, timeoutMs = 12000) {
  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, headers: headers(), signal: abortController.signal });
    let payload;
    try { payload = await response.json(); } catch { throw new ApiError(502, 'Code runner returned an invalid response'); }
    if (!response.ok) throw new ApiError(502, 'Code runner request failed');
    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'AbortError') throw new ApiError(504, 'Code runner timed out');
    throw new ApiError(503, 'Code runner is unavailable');
  } finally {
    clearTimeout(timeout);
  }
}

const baseUrl = () => env.judge0Url.replace(/\/+$/, '');

async function run({ sourceCode, language, stdin }) {
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) throw new ApiError(400, 'Unsupported language');
  const created = await request(`${baseUrl()}/submissions/?base64_encoded=false&wait=false`, {
    method: 'POST',
    body: JSON.stringify({ source_code: sourceCode, language_id: languageId, stdin, ...RUN_LIMITS }),
  });
  if (typeof created.token !== 'string' || !created.token) throw new ApiError(502, 'Code runner returned an invalid submission');

  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const result = await request(`${baseUrl()}/submissions/${encodeURIComponent(created.token)}?base64_encoded=false&fields=stdout,stderr,compile_output,status,time,memory,message`, { method: 'GET' });
    const statusId = result.status?.id;
    if (!TERMINAL_STATUS_IDS.has(statusId)) continue;
    return {
      output: typeof result.stdout === 'string' ? result.stdout : '',
      status: String(result.status?.description || result.message || 'Unknown'),
      timeMs: Number.isFinite(Number(result.time)) ? Math.round(Number(result.time) * 1000) : null,
      memoryKb: Number.isFinite(Number(result.memory)) ? Number(result.memory) : null,
      error: result.compile_output || result.stderr || result.message || null,
    };
  }
  throw new ApiError(504, 'Code runner timed out');
}

export default { run };
