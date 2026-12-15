import { randomUUID } from 'node:crypto';
import app from '../src/app.js';
import mongoose from 'mongoose';
import User from '../src/models/User.model.js';
import { connectDB } from '../src/config/db.js';
import env from '../src/config/env.js';

const suffix = randomUUID();
const email = `smoke-google-${suffix}@placementpilot.test`;
const linkedEmail = `smoke-google-linked-${suffix}@placementpilot.test`;
const googleId = `smoke-google-sub-${suffix}`;
const linkedGoogleId = `smoke-google-linked-sub-${suffix}`;
const originalFetch = globalThis.fetch;
let server;
let connected = false;
let failures = 0;

const check = (label, passed) => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) failures += 1;
};

const responseJson = async (response) => {
  try { return await response.json(); } catch { return null; }
};

if (!env.googleClientId) {
  console.log('FAIL Google auth smoke setup (GOOGLE_CLIENT_ID is not configured)');
  process.exitCode = 1;
} else {
  try {
    await connectDB();
    connected = true;
    await User.init();
    globalThis.fetch = async (input, init) => {
      const url = new URL(typeof input === 'string' ? input : input.url);
      if (url.hostname === 'oauth2.googleapis.com' && url.pathname === '/tokeninfo') {
        const credential = url.searchParams.get('id_token');
        if (credential === 'smoke-google-invalid') {
          return new Response('{}', { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        const isLinked = credential === 'smoke-google-linked';
        return Response.json({
          aud: env.googleClientId,
          iss: 'https://accounts.google.com',
          email_verified: 'true',
          exp: String(Math.floor(Date.now() / 1000) + 300),
          sub: isLinked ? linkedGoogleId : googleId,
          email: isLinked ? linkedEmail : email,
          name: 'Smoke Google User',
        });
      }
      return originalFetch(input, init);
    };

    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}/api/auth`;
    const googleLogin = (credential) => fetch(`${baseUrl}/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });

    const firstResponse = await googleLogin('smoke-google-valid');
    const first = await responseJson(firstResponse);
    check('valid Google identity creates a student and JWT', firstResponse.status === 200 && first?.data?.user?.email === email && Boolean(first?.data?.token) && first?.data?.user?.role === 'student');

    const repeatResponse = await googleLogin('smoke-google-valid');
    const repeat = await responseJson(repeatResponse);
    check('repeat Google sign-in returns the same account', repeatResponse.status === 200 && repeat?.data?.user?.id === first?.data?.user?.id);

    const invalidResponse = await googleLogin('smoke-google-invalid');
    check('invalid Google credential returns 401', invalidResponse.status === 401);
    await invalidResponse.arrayBuffer();

    await User.create({ name: 'Existing Smoke User', email: linkedEmail, passwordHash: 'smoke-only-not-a-real-hash' });
    const linkResponse = await googleLogin('smoke-google-linked');
    const linked = await responseJson(linkResponse);
    check('verified Google email links to existing account', linkResponse.status === 200 && linked?.data?.user?.email === linkedEmail);

    const linkedRecord = await User.findOne({ email: linkedEmail }).select('+googleId');
    check('linked Google subject is stored on existing account', linkedRecord?.googleId === linkedGoogleId);
  } catch (error) {
    console.log(`FAIL Google auth smoke setup or request (${error.name})`);
    failures += 1;
  } finally {
    globalThis.fetch = originalFetch;
    if (connected) {
      try {
        await User.deleteMany({ email: { $in: [email, linkedEmail] } });
      } catch {
        console.log('FAIL Google auth test user cleanup');
        failures += 1;
      }
      await mongoose.disconnect();
    }
    if (server) await new Promise((resolve) => server.close(resolve));
  }

  if (failures > 0) process.exitCode = 1;
  else console.log('PASS all Google auth smoke checks');
}
