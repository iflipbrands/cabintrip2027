import { createNotionPage, validateSubmission } from '../../server/notion.js';
import {
  assertBodySize,
  assertMethod,
  assertRateLimit,
  clientIp,
  isHoneypotTriggered,
  parseBody,
  safeError,
} from '../../server/protect.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    assertMethod(req.method, 'POST');
    assertBodySize(req.headers['content-length']);
    const body = parseBody(req.body);
    if (isHoneypotTriggered(body)) return res.status(201).json({ ok: true });
    assertRateLimit(clientIp(req));
    const { kind, fields } = await validateSubmission(body);
    await createNotionPage(kind, fields);
    return res.status(201).json({ ok: true });
  } catch (error) {
    const { status, message } = safeError(error);
    return res.status(status).json({ error: message });
  }
}
