import 'dotenv/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.model.js';

const tag = `smoke-job-analysis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const description = `${'Software Engineer role. Build and maintain web applications using JavaScript, React, Node.js, and MongoDB. '.repeat(2)}Candidates collaborate with product and engineering teams, communicate clearly, and participate in technical interviews.`;
let userId;
let server;
let failures = 0;

const report = (name, passed, detail = '') => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!passed) failures += 1;
};

try {
  await connectDB();
  const passwordHash = await bcrypt.hash(`${tag}-password`, 10);
  const user = await User.create({ name: 'Job Analysis Smoke', email: `${tag}@example.test`, passwordHash });
  userId = user._id;

  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}/api/ai/jobs/analyze`;
  const token = jwt.sign({ sub: String(user._id), role: 'student' }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '5m' });
  const call = (body, authenticated = true) => fetch(base, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authenticated ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const unauthorized = await call({ description });
  report('unauthenticated analysis is rejected', unauthorized.status === 401, `HTTP ${unauthorized.status}`);
  await unauthorized.arrayBuffer();

  const invalid = await call({ description: 'Too short' });
  report('description below 50 characters is rejected', invalid.status === 400, `HTTP ${invalid.status}`);
  await invalid.arrayBuffer();

  const tooLong = await call({ description: 'x'.repeat(20_001) });
  report('description above 20,000 characters is rejected', tooLong.status === 400, `HTTP ${tooLong.status}`);
  await tooLong.arrayBuffer();

  const valid = await call({ description });
  const payload = await valid.json();
  if (env.aiServiceKey) {
    const analysis = payload?.data?.analysis;
    const complete = valid.status === 200 && payload.success === true &&
      analysis?.role_overview && analysis?.technical_skills && analysis?.eligibility &&
      Array.isArray(analysis.soft_skills) && Array.isArray(analysis.responsibilities) &&
      Array.isArray(analysis.selection_stages) && Array.isArray(analysis.keywords) &&
      Array.isArray(analysis.preparation_plan);
    report('valid description returns a structured AI role analysis', complete, `HTTP ${valid.status}`);
  } else {
    report(
      'valid description reports AI not configured without fake results',
      valid.status === 503 && payload.success === false && payload.message === 'AI service is not configured',
      `HTTP ${valid.status}`,
    );
  }
} catch (error) {
  report('smoke setup and requests completed', false, error?.name || 'Unexpected error');
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (userId) await User.deleteOne({ _id: userId });
  await mongoose.disconnect();
}

process.exitCode = failures ? 1 : 0;
