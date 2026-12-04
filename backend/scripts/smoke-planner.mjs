import http from 'node:http';
import { once } from 'node:events';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import env from '../src/config/env.js';
import PrepActivity from '../src/models/PrepActivity.model.js';
import User from '../src/models/User.model.js';

const runId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const emailA = `planner-smoke-a-${runId}@example.test`;
const emailB = `planner-smoke-b-${runId}@example.test`;
let userA;
let userB;
let appServer;
let fakeAiServer;
let fakeAiPort;
let checksFailed = false;
let plannerPayload;

const report = (label, passed) => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) checksFailed = true;
};

const fakePlan = {
  overview: 'Focus on the latest weaker results and revisit core concepts.',
  focus_areas: [{ topic: 'Aptitude practice', priority: 'high', reason: 'Recent score needs work.', action: 'Practice timed questions and review errors.' }],
  week_plan: Array.from({ length: 7 }, (_, index) => ({ day: `Day ${index + 1}`, tasks: ['Complete one focused practice block.'] })),
};
const fakeQuestions = Array.from({ length: 5 }, (_, index) => ({
  id: `question-${index + 1}`,
  prompt: `Smoke aptitude question ${index + 1}`,
  options: ['A', 'B', 'C', 'D'],
  correct_answer: 'A',
  explanation: 'Smoke explanation.',
  starter_code: '',
  rubric: [],
}));

try {
  await connectDB();
  userA = await User.create({ name: 'Planner Smoke A', email: emailA, passwordHash: 'smoke-only-hash' });
  userB = await User.create({ name: 'Planner Smoke B', email: emailB, passwordHash: 'smoke-only-hash' });
  await PrepActivity.create([
    { userId: userA._id, kind: 'assessment', category: 'aptitude', title: 'Aptitude practice', score: 40, correct: 2, total: 5, weakAreas: ['Number series'], strengths: ['Ratios'] },
    { userId: userB._id, kind: 'assessment', category: 'technical', title: 'Private other-user record', score: 100, correct: 5, total: 5, weakAreas: [], strengths: ['Everything'] },
  ]);

  fakeAiServer = http.createServer(async (request, response) => {
    if (request.method !== 'POST' || request.headers['x-internal-key'] !== 'planner-smoke-key') {
      response.writeHead(404).end();
      return;
    }
    let raw = '';
    for await (const chunk of request) raw += chunk;
    plannerPayload = JSON.parse(raw);
    response.writeHead(200, { 'Content-Type': 'application/json' });
    if (request.url === '/internal/planner/generate') {
      plannerPayload = JSON.parse(raw);
      response.end(JSON.stringify({ status: 'ok', plan: fakePlan }));
    } else if (request.url === '/internal/assessments/generate') {
      const assessmentRequest = JSON.parse(raw);
      const questions = assessmentRequest.track === 'coding'
        ? [{ id: 'coding-task', prompt: 'Write a function that returns the sum of an array.', options: [], correct_answer: '', explanation: '', starter_code: '', rubric: ['Handle empty input', 'Return the sum'] }]
        : fakeQuestions;
      response.end(JSON.stringify({ status: 'ok', assessment: { title: 'Smoke test', instructions: 'Answer all questions.', questions } }));
    } else if (request.url === '/internal/assessments/grade-code') {
      response.end(JSON.stringify({ status: 'ok', grade: { passed: true, score: 75, feedback: 'Good solution.', strengths: ['Readable'], improvements: ['Check empty input'] } }));
    } else if (request.url === '/internal/interviews/answer') {
      response.end(JSON.stringify({ status: 'ok', feedback: { score: 82, overall_feedback: 'Good structure.', strengths: ['Clear example'], improvements: ['Add outcome'], follow_up_question: '' } }));
    } else {
      response.writeHead(404).end();
    }
  });
  fakeAiServer.listen(0, '127.0.0.1');
  await once(fakeAiServer, 'listening');
  fakeAiPort = fakeAiServer.address().port;
  env.aiServiceUrl = `http://127.0.0.1:${fakeAiPort}`;
  env.aiServiceKey = 'planner-smoke-key';

  appServer = app.listen(0, '127.0.0.1');
  await once(appServer, 'listening');
  const apiUrl = `http://127.0.0.1:${appServer.address().port}/api/ai/planner`;
  const unauthenticated = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  report('planner endpoint requires authentication', unauthenticated.status === 401);

  const accessToken = jwt.sign({ sub: userA._id.toString() }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '5m' });
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` };
  const assessmentResponse = await fetch(apiUrl.replace('/planner', '/assessments'), {
    method: 'POST', headers, body: JSON.stringify({ track: 'aptitude', difficulty: 'medium' }),
  });
  const assessmentPayload = await assessmentResponse.json();
  const answerMap = Object.fromEntries(fakeQuestions.map((question) => [question.id, 'B']));
  const gradeResponse = await fetch(apiUrl.replace('/planner', '/assessments/grade'), {
    method: 'POST', headers, body: JSON.stringify({ attempt_token: assessmentPayload.data?.attemptToken, answers: answerMap }),
  });
  const gradePayload = await gradeResponse.json();
  report('assessment score is stored for the signed-in user', assessmentResponse.status === 200 && gradeResponse.status === 200 && gradePayload.data?.score === 0);

  const codingAssessmentResponse = await fetch(apiUrl.replace('/planner', '/assessments'), {
    method: 'POST', headers, body: JSON.stringify({ track: 'coding', difficulty: 'easy' }),
  });
  const codingAssessment = await codingAssessmentResponse.json();
  const codingGradeResponse = await fetch(apiUrl.replace('/planner', '/assessments/grade-code'), {
    method: 'POST', headers,
    body: JSON.stringify({ attempt_token: codingAssessment.data?.attemptToken, answer: 'function sum(values) { return values.reduce((total, value) => total + value, 0); }' }),
  });
  const codingGrade = await codingGradeResponse.json();
  report('coding feedback is recorded as an assessment activity', codingAssessmentResponse.status === 200 && codingGradeResponse.status === 200 && codingGrade.data?.grade?.score === 75);

  const interviewResponse = await fetch(apiUrl.replace('/planner', '/interviews/answer'), {
    method: 'POST', headers,
    body: JSON.stringify({ role: 'Software Engineer', interview_type: 'hr', question: 'Describe a challenge you worked through.', evaluation_focus: ['specific action'], answer: 'I clarified the problem, agreed on a plan, and checked the result with the team.' }),
  });
  report('interview feedback is recorded for the signed-in user', interviewResponse.status === 200);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({ target_role: 'Software Engineer' }),
  });
  const payload = await response.json();
  report('planner returns saved activities and a weekly plan', response.status === 200 && payload.success === true && payload.data?.plan?.week_plan?.length === 7 && payload.data?.activities?.length === 4);
  report('planner sends only signed-in user activities to AI', plannerPayload?.activities?.length === 4 && plannerPayload.activities.some((activity) => activity.score === 40 && activity.weak_areas.includes('Number series')) && plannerPayload.activities.some((activity) => activity.category === 'coding' && activity.score === 75) && plannerPayload.activities.every((activity) => activity.title !== 'Private other-user record'));

  const progressResponse = await fetch(apiUrl.replace('/planner', '/progress'), { headers: { Authorization: `Bearer ${accessToken}` } });
  const progressPayload = await progressResponse.json();
  report('dashboard progress shows this user assessment and interview history', progressResponse.status === 200 && progressPayload.data?.progress?.assessments?.count === 3 && progressPayload.data?.progress?.interviews?.count === 1 && progressPayload.data?.progress?.recent_activities?.every((activity) => activity.title !== 'Private other-user record'));
} catch {
  console.log('FAIL planner smoke setup or database check (details omitted)');
  checksFailed = true;
} finally {
  if (appServer) await new Promise((resolve) => appServer.close(resolve));
  if (fakeAiServer) await new Promise((resolve) => fakeAiServer.close(resolve));
  if (userA || userB) {
    const ids = [userA?._id, userB?._id].filter(Boolean);
    try {
      await PrepActivity.deleteMany({ userId: { $in: ids } });
      await User.deleteMany({ _id: { $in: ids } });
      console.log('PASS smoke users and activity records cleaned up');
    } catch {
      console.log('FAIL smoke data cleanup (details omitted)');
      checksFailed = true;
    }
  }
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect().catch(() => {});
}

process.exitCode = checksFailed ? 1 : 0;
