import { randomUUID } from 'node:crypto';
import app from '../src/app.js';
import mongoose from 'mongoose';
import User from '../src/models/User.model.js';
import { connectDB } from '../src/config/db.js';

const email = `smoke-auth-${randomUUID()}@placementpilot.test`;
let server;
let connected = false;
let failures = 0;
let token;

const check = (label, passed) => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) failures += 1;
};

const responseJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

try {
  await connectDB();
  connected = true;
  await User.init();

  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/auth`;
  const registerResponse = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Smoke User',
      email,
      password: 'SmokePass123',
      role: 'admin',
    }),
  });
  const registration = await responseJson(registerResponse);
  token = registration?.data?.token;
  const user = registration?.data?.user;
  check(
    'register returns 201, token, and no passwordHash',
    registerResponse.status === 201 && Boolean(token) && Boolean(user) && !('passwordHash' in user),
  );
  check('role supplied as admin is stored as student', user?.role === 'student');

  const duplicateResponse = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke User', email, password: 'SmokePass123' }),
  });
  check('same email returns 409', duplicateResponse.status === 409);
  await duplicateResponse.arrayBuffer();

  const loginResponse = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'SmokePass123' }),
  });
  const login = await responseJson(loginResponse);
  check('valid login returns 200 and token', loginResponse.status === 200 && Boolean(login?.data?.token));

  const wrongPasswordResponse = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'WrongPass123' }),
  });
  const wrongPassword = await responseJson(wrongPasswordResponse);
  check(
    'wrong password returns 401',
    wrongPasswordResponse.status === 401 && wrongPassword?.message === 'Invalid email or password',
  );

  const unknownEmailResponse = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `unknown-${randomUUID()}@placementpilot.test`, password: 'WrongPass123' }),
  });
  const unknownEmail = await responseJson(unknownEmailResponse);
  check(
    'unknown email returns the same 401 message',
    unknownEmailResponse.status === 401 && unknownEmail?.message === wrongPassword?.message,
  );

  const meResponse = await fetch(`${baseUrl}/me`, { headers: { Authorization: `Bearer ${token}` } });
  const me = await responseJson(meResponse);
  check('GET /me with token returns 200', meResponse.status === 200 && me?.success === true);

  const noTokenResponse = await fetch(`${baseUrl}/me`);
  check('GET /me without token returns 401', noTokenResponse.status === 401);
  await noTokenResponse.arrayBuffer();

  let tamperedToken = 'invalid';
  if (token) {
    const [header, payload, signature] = token.split('.');
    const changedFirstChar = signature.startsWith('a') ? 'b' : 'a';
    tamperedToken = `${header}.${payload}.${changedFirstChar}${signature.slice(1)}`;
  }
  const tamperedResponse = await fetch(`${baseUrl}/me`, {
    headers: { Authorization: `Bearer ${tamperedToken}` },
  });
  check('GET /me with tampered token returns 401', tamperedResponse.status === 401);
  await tamperedResponse.arrayBuffer();
} catch (error) {
  console.log(`FAIL smoke setup or request (${error.name})`);
  failures += 1;
} finally {
  if (connected) {
    try {
      await User.deleteOne({ email });
    } catch {
      console.log('FAIL test user cleanup');
      failures += 1;
    }
    await mongoose.disconnect();
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
}

if (failures > 0) process.exitCode = 1;
else console.log('PASS all auth smoke checks');
