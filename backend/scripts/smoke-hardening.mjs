process.env.NODE_ENV ||= 'test';
process.env.MONGODB_URI ||= 'mongodb://127.0.0.1:27017/placementpilot_smoke_unused';
process.env.JWT_SECRET ||= 'placementpilot-hardening-smoke-secret-000000000000000000000000';

const { default: app } = await import('../src/app.js');

let failures = 0;
let server;

const check = (label, passed) => {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) failures += 1;
};

try {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const healthResponse = await fetch(`${baseUrl}/health`);
  check(
    'GET /api/health returns Helmet security headers',
    healthResponse.status === 200 && healthResponse.headers.get('x-content-type-options') === 'nosniff',
  );
  await healthResponse.arrayBuffer();

  const loginResponses = [];
  for (let attempt = 0; attempt < 11; attempt += 1) {
    loginResponses.push(
      await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }),
    );
  }

  const lastResponse = loginResponses.at(-1);
  const lastBody = await lastResponse.json();
  check(
    '11th rapid login attempt returns the configured 429 response',
    lastResponse.status === 429 &&
      lastBody.success === false &&
      lastBody.message === 'Too many attempts, try again later',
  );
  await Promise.all(loginResponses.slice(0, -1).map((response) => response.arrayBuffer()));
} catch (error) {
  console.log(`FAIL smoke setup or request (${error.name})`);
  failures += 1;
} finally {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
}

if (failures > 0) process.exitCode = 1;
else console.log('PASS all hardening smoke checks');
