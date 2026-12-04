import 'dotenv/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.model.js';
import Question from '../src/models/Question.model.js';
import Attempt from '../src/models/Attempt.model.js';

const tag = `smoke-assessment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const userIds = [];
let questionIds = [];
let attemptIds = [];
let server;
let failures = 0;
const report = (name, passed, detail = '') => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!passed) failures += 1;
};

try {
  await connectDB();
  const passwordHash = await bcrypt.hash(`${tag}-password`, 10);
  const users = await User.create([
    { name: 'Smoke User A', email: `${tag}-a@example.test`, passwordHash },
    { name: 'Smoke User B', email: `${tag}-b@example.test`, passwordHash },
  ]);
  userIds.push(...users.map((user) => user._id));
  const questions = await Question.create(Array.from({ length: 5 }, (_, index) => ({
    seedKey: `${tag}-${index}`,
    type: 'aptitude', topic: 'Smoke Topic', difficulty: 'easy',
    text: `Temporary smoke question ${index + 1}?`,
    options: ['A', 'B', 'C', 'D'], correctIndex: index % 4,
    explanation: `Temporary explanation ${index + 1}.`, tags: ['smoke'],
  })));
  questionIds = questions.map((question) => question._id);

  server = app.listen(0);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}/api/assessment`;
  const tokens = users.map((user) => jwt.sign({ sub: String(user._id), role: 'student' }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '5m' }));
  const call = (path, { token, method = 'GET', body } = {}) => fetch(`${base}${path}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const unauthorized = await call('/topics');
  report('unauthenticated request is rejected', unauthorized.status === 401, `HTTP ${unauthorized.status}`);

  const invalid = await call('/start', { token: tokens[0], method: 'POST', body: { type: 'coding', count: 2 } });
  report('invalid start body is rejected', invalid.status === 400, `HTTP ${invalid.status}`);

  const started = await call('/start', { token: tokens[0], method: 'POST', body: { type: 'aptitude', topic: 'Smoke Topic', count: 5 } });
  const startedPayload = await started.json();
  const attemptId = startedPayload?.data?.attemptId;
  if (attemptId) attemptIds.push(new mongoose.Types.ObjectId(attemptId));
  const safeQuestions = startedPayload?.data?.questions || [];
  report('question answers are not leaked at start', started.status === 201 && safeQuestions.length === 5 && safeQuestions.every((question) => !('correctIndex' in question) && !('explanation' in question)), `HTTP ${started.status}`);

  const blocked = await call(`/attempts/${attemptId}`, { token: tokens[1] });
  report('another user cannot read an attempt', blocked.status === 404, `HTTP ${blocked.status}`);

  const answers = safeQuestions.map((question, index) => ({ questionId: question.questionId, selectedIndex: index % 4, timeSpentSec: 6 }));
  const submitted = await call(`/${attemptId}/submit`, { token: tokens[0], method: 'POST', body: { answers } });
  const result = (await submitted.json())?.data;
  const expectedScore = answers.reduce((score, answer, index) => score + (answer.selectedIndex === index % 4 ? 1 : 0), 0);
  report('submit is scored on the server with question review', submitted.status === 200 && result?.score === expectedScore && result?.results?.length === 5 && result.results.every((item) => typeof item.correct === 'boolean' && item.explanation), `HTTP ${submitted.status}`);

  const secondSubmit = await call(`/${attemptId}/submit`, { token: tokens[0], method: 'POST', body: { answers } });
  report('second submission is rejected', secondSubmit.status === 409, `HTTP ${secondSubmit.status}`);

  const ownDetail = await call(`/attempts/${attemptId}`, { token: tokens[0] });
  report('owner can read submitted result', ownDetail.status === 200, `HTTP ${ownDetail.status}`);
} catch (error) {
  report('smoke setup and requests completed', false, error.message);
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (attemptIds.length) await Attempt.deleteMany({ _id: { $in: attemptIds } });
  if (questionIds.length) await Question.deleteMany({ _id: { $in: questionIds } });
  if (userIds.length) await User.deleteMany({ _id: { $in: userIds } });
  await mongoose.disconnect();
}

process.exitCode = failures ? 1 : 0;
