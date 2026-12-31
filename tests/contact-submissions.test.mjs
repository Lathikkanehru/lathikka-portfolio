import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { handler } from '../netlify/functions/contact-submissions.mjs';

const originalEnv = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  CONTACT_ADMIN_TOKEN: process.env.CONTACT_ADMIN_TOKEN
};
const originalFetch = globalThis.fetch;
let fetchCalls;

beforeEach(() => {
  process.env.SUPABASE_URL = 'https://project.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'server-only-key';
  process.env.CONTACT_ADMIN_TOKEN = 'long-random-admin-token';
  fetchCalls = [];
  globalThis.fetch = async (url, options) => {
    fetchCalls.push({ url, options });
    if (options.method === 'POST') return new Response(null, { status: 201 });
    return new Response(JSON.stringify([{ id: '1', name: 'Test User' }]), {
      status: 206,
      headers: { 'content-range': '0-0/1' }
    });
  };
});

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  globalThis.fetch = originalFetch;
});

test('stores a valid contact submission with the server-only Supabase key', async () => {
  const response = await handler({
    httpMethod: 'POST',
    body: JSON.stringify({ name: 'Test User', email: 'test@example.com', message: 'Hello there' })
  });

  assert.equal(response.statusCode, 201);
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].options.headers.Authorization, 'Bearer server-only-key');
});

test('rejects invalid submissions without calling Supabase', async () => {
  const response = await handler({
    httpMethod: 'POST',
    body: JSON.stringify({ name: ' ', email: 'not-an-email', message: '' })
  });

  assert.equal(response.statusCode, 400);
  assert.equal(fetchCalls.length, 0);
});

test('requires the admin token to retrieve submissions', async () => {
  const response = await handler({
    httpMethod: 'GET',
    headers: {},
    queryStringParameters: {}
  });

  assert.equal(response.statusCode, 401);
  assert.equal(fetchCalls.length, 0);
});

test('returns saved submissions to an authorized admin', async () => {
  const response = await handler({
    httpMethod: 'GET',
    headers: { authorization: 'Bearer long-random-admin-token' },
    queryStringParameters: { limit: '1', offset: '0' }
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body).submissions, [{ id: '1', name: 'Test User' }]);
  assert.equal(JSON.parse(response.body).total, 1);
});
