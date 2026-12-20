const MAX_BODY_BYTES = 16 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;
const hits = new Map();

export function safeError(error) {
  const status = Number.isInteger(error?.status) ? error.status : 400;
  if (error?.safe && error.message) return { status, message: error.message };
  if (status === 413) return { status, message: 'The submission is too large.' };
  if (status === 429) return { status, message: 'Please wait a few minutes and try again.' };
  if (status === 405) return { status, message: 'Method not allowed.' };
  if (status === 503) return { status, message: 'Form submissions are not available yet.' };
  return { status: status >= 500 ? 502 : 400, message: 'Unable to save the response right now.' };
}

export function methodNotAllowed() {
  const error = new Error('Method not allowed.');
  error.status = 405;
  error.safe = true;
  return error;
}

export function assertMethod(method, allowed) {
  if (method !== allowed) throw methodNotAllowed();
}

export function assertBodySize(contentLength) {
  const size = Number(contentLength || 0);
  if (Number.isFinite(size) && size > MAX_BODY_BYTES) {
    const error = new Error('The submission is too large.');
    error.status = 413;
    error.safe = true;
    throw error;
  }
}

export function clientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

export function assertRateLimit(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    const error = new Error('Please wait a few minutes and try again.');
    error.status = 429;
    error.safe = true;
    throw error;
  }
  recent.push(now);
  hits.set(ip, recent);
}

export function isHoneypotTriggered(body) {
  const trap = body?.website ?? body?.company ?? body?.fields?.website;
  return typeof trap === 'string' && trap.trim() !== '';
}

export function parseBody(body) {
  if (body == null || body === '') return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      const error = new Error('Submit the form as JSON.');
      error.status = 400;
      error.safe = true;
      throw error;
    }
  }
  if (typeof body === 'object') return body;
  const error = new Error('Submit the form as JSON.');
  error.status = 400;
  error.safe = true;
  throw error;
}

export { MAX_BODY_BYTES };
