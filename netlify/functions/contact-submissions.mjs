import { timingSafeEqual } from 'node:crypto';

const TABLE_URL = '/rest/v1/contact_submissions';
const MAX_BODY_BYTES = 16_384;

function respond(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(payload)
  };
}

function getSupabaseConfig() {
  const projectUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!projectUrl || !serviceKey) return null;

  let url;
  try {
    url = new URL(projectUrl);
  } catch {
    return null;
  }

  const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);
  if ((url.protocol !== 'https:' && !isLocal) || url.username || url.password) return null;

  return { url: new URL(TABLE_URL, url), serviceKey };
}

function isValidAdminToken(event) {
  const expected = process.env.CONTACT_ADMIN_TOKEN;
  const authorization = event.headers?.authorization || event.headers?.Authorization || '';
  if (!expected || !authorization.startsWith('Bearer ')) return false;

  const provided = Buffer.from(authorization.slice(7));
  const expectedBytes = Buffer.from(expected);
  return provided.length === expectedBytes.length && timingSafeEqual(provided, expectedBytes);
}

function parseSubmission(event) {
  if (!event.body) return { error: 'Please enter your name, email, and message.' };

  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return { error: 'Your message is too long to submit.' };
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { error: 'Please submit a valid form.' };
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Please submit a valid form.' };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 1 || name.length > 100) {
    return { error: 'Please enter a name of 1 to 100 characters.' };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (message.length < 1 || message.length > 5000) {
    return { error: 'Please enter a message of 1 to 5000 characters.' };
  }

  return { submission: { name, email, message } };
}

async function createSubmission(event, config) {
  const parsed = parseSubmission(event);
  if (parsed.error) return respond(400, { message: parsed.error });

  try {
    const result = await fetch(config.url, {
      method: 'POST',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(parsed.submission)
    });

    if (!result.ok) {
      console.error('Supabase contact insert failed:', result.status);
      return respond(502, { message: 'Your message could not be saved. Please try again later.' });
    }

    return respond(201, { message: 'Your message was saved.' });
  } catch (error) {
    console.error('Supabase contact insert request failed:', error.message);
    return respond(502, { message: 'Unable to reach the message service. Please try again later.' });
  }
}

async function listSubmissions(event, config) {
  if (!isValidAdminToken(event)) {
    return respond(401, { message: 'A valid admin token is required.' });
  }

  const params = event.queryStringParameters || {};
  const limit = params.limit === undefined ? 50 : Number(params.limit);
  const offset = params.offset === undefined ? 0 : Number(params.offset);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isInteger(offset) || offset < 0 || offset > 1_000_000) {
    return respond(400, { message: 'Use a limit from 1 to 100 and a non-negative integer offset.' });
  }

  try {
    const url = new URL(config.url);
    url.searchParams.set('select', 'id,name,email,message,created_at');
    url.searchParams.set('order', 'created_at.desc');

    const result = await fetch(url, {
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        Prefer: 'count=exact',
        'Range-Unit': 'items',
        Range: `${offset}-${offset + limit - 1}`
      }
    });

    if (!result.ok) {
      console.error('Supabase contact query failed:', result.status);
      return respond(502, { message: 'Saved messages could not be retrieved. Please try again later.' });
    }

    const submissions = await result.json();
    const contentRange = result.headers.get('content-range') || '';
    const totalValue = contentRange.split('/')[1];
    const total = totalValue && totalValue !== '*' ? Number(totalValue) : null;
    return respond(200, { submissions, limit, offset, total });
  } catch (error) {
    console.error('Supabase contact query request failed:', error.message);
    return respond(502, { message: 'Unable to reach the message service. Please try again later.' });
  }
}

export const handler = async (event) => {
  const method = event.httpMethod;
  if (method !== 'POST' && method !== 'GET') {
    return respond(405, { message: 'Method not allowed.' });
  }

  const config = getSupabaseConfig();
  if (!config) {
    console.error('Supabase contact function is missing valid server configuration.');
    return respond(503, { message: 'The message service is not configured yet.' });
  }

  if (method === 'POST') return createSubmission(event, config);
  return listSubmissions(event, config);
};
