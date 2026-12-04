import 'dotenv/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import CodingProblem from '../src/models/CodingProblem.model.js';
import Submission from '../src/models/Submission.model.js';
import User from '../src/models/User.model.js';
import { isCodeRunnerConfigured } from '../src/services/codeRunner/index.js';

const tag = `smoke-coding-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const userIds = [];
let problemId;
let submissionIds = [];
let server;
let failures = 0;
const report = (name, passed, detail = '') => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!passed) failures += 1;
};

try {
  await connectDB();
  const passwordHash = await bcrypt.hash(`${tag}-password`, 10);
  const user = await User.create({ name: 'Coding Smoke User', email: `${tag}@example.test`, passwordHash });
  userIds.push(user._id);
  const problem = await CodingProblem.create({
    slug: tag, title: 'Temporary smoke problem', statement: 'Temporary test fixture.', difficulty: 'easy',
    topics: ['smoke'], constraints: [],
    starterCode: { python: '', javascript: '', java: '', cpp: '' },
    publicTestCases: [{ input: 'PUBLIC_INPUT', expectedOutput: 'PUBLIC_EXPECTED' }],
    hiddenTestCases: [{ input: 'HIDDEN_INPUT_SENTINEL', expectedOutput: 'HIDDEN_EXPECTED_SENTINEL' }],
  });
  problemId = problem._id;

  server = app.listen(0);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}/api/coding`;
  const token = jwt.sign({ sub: String(user._id), role: 'student' }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '5m' });
  const call = (path, { authenticated = true, method = 'GET', body } = {}) => fetch(`${base}${path}`, {
    method,
    headers: { ...(authenticated ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const unauthenticated = await call(`/problems/${tag}/run`, { authenticated: false, method: 'POST', body: { language: 'python', sourceCode: 'print(1)' } });
  report('unauthenticated run is rejected', unauthenticated.status === 401, `HTTP ${unauthenticated.status}`);

  const detail = await call(`/problems/${tag}`);
  const detailText = await detail.text();
  report('problem detail hides hidden tests', detail.status === 200 && !detailText.includes('HIDDEN_INPUT_SENTINEL') && !detailText.includes('HIDDEN_EXPECTED_SENTINEL'), `HTTP ${detail.status}`);

  const oversized = await call(`/problems/${tag}/run`, { method: 'POST', body: { language: 'python', sourceCode: 'x'.repeat(20 * 1024 + 1) } });
  report('oversized source is rejected', oversized.status === 400, `HTTP ${oversized.status}`);

  const badLanguage = await call(`/problems/${tag}/run`, { method: 'POST', body: { language: 'ruby', sourceCode: 'puts 1' } });
  report('unsupported language is rejected', badLanguage.status === 400, `HTTP ${badLanguage.status}`);

  if (!isCodeRunnerConfigured()) {
    const notConfigured = await call(`/problems/${tag}/run`, { method: 'POST', body: { language: 'python', sourceCode: 'print(1)' } });
    const payload = await notConfigured.json();
    report('missing runner configuration returns 503', notConfigured.status === 503 && payload.message === 'Code runner not configured', `HTTP ${notConfigured.status}`);
  } else {
    const run = await call(`/problems/${tag}/run`, { method: 'POST', body: { language: 'python', sourceCode: 'print("PUBLIC_EXPECTED")' } });
    report('configured runner executes public cases', run.status === 200, `HTTP ${run.status}`);
  }

  // Exercise the response sanitizer directly: it must never serialize case data.
  const submission = await Submission.create({
    user: user._id, problem: problem._id, language: 'python', sourceCode: 'print(0)',
    results: [{ caseIndex: 0, passed: false, timeMs: 1, memoryKb: 1000, status: 'Wrong Answer' }], passedCount: 0, total: 2,
  });
  submissionIds.push(submission._id);
  const history = await call('/submissions');
  const historyText = await history.text();
  report('submission history does not expose hidden test data', history.status === 200 && !historyText.includes('HIDDEN_INPUT_SENTINEL') && !historyText.includes('HIDDEN_EXPECTED_SENTINEL'), `HTTP ${history.status}`);
} catch (error) {
  report('smoke setup and requests completed', false, error.message);
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (submissionIds.length) await Submission.deleteMany({ _id: { $in: submissionIds } });
  if (problemId) await CodingProblem.deleteOne({ _id: problemId });
  if (userIds.length) await User.deleteMany({ _id: { $in: userIds } });
  await mongoose.disconnect();
}

process.exitCode = failures ? 1 : 0;
