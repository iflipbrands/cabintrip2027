import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createNotionPage, listDirectoryNicknames, notionConfiguration, validateSubmission } from './notion.js';
import {
  MAX_BODY_BYTES,
  assertBodySize,
  assertRateLimit,
  clientIp,
  isHoneypotTriggered,
  parseBody,
  safeError,
} from './protect.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');
app.use(express.json({
  limit: MAX_BODY_BYTES,
  verify: (req, _res, buf) => {
    req.rawBodyLength = buf.length;
  },
}));

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true });
});

app.get('/api/notion/status', (_req, res) => {
  const { hasToken, configuredKinds, forms, checks } = notionConfiguration();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    configured: hasToken && configuredKinds.length > 0,
    configuredKinds,
    formSubmissionsEnabled: hasToken && configuredKinds.length > 0,
    hasToken,
    checks,
    forms,
    message: hasToken && configuredKinds.length > 0
      ? 'Notion integration is configured for the listed form types.'
      : 'Configure the server-only Notion environment variables and confirmed property mappings before accepting submissions.',
  });
});

app.get('/api/notion/participants', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const participants = await listDirectoryNicknames();
    res.json({ participants });
  } catch (error) {
    const { status, message } = safeError(error);
    res.status(status).json({ error: message === 'Unable to save the response right now.' ? 'Unable to load the directory right now.' : message });
  }
});

app.post('/api/notion/submit', async (req, res) => {
  try {
    assertBodySize(req.headers['content-length'] || req.rawBodyLength);
    const body = parseBody(req.body);
    if (isHoneypotTriggered(body)) return res.status(201).json({ ok: true });
    assertRateLimit(clientIp(req));
    const { kind, fields } = await validateSubmission(body);
    await createNotionPage(kind, fields);
    res.status(201).json({ ok: true });
  } catch (error) {
    const { status, message } = safeError(error);
    res.status(status).json({ error: message });
  }
});

app.use('/api/notion/submit', (_req, res) => {
  res.status(405).json({ error: 'Method not allowed.' });
});

app.use((error, _req, res, next) => {
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The submission is too large.' });
  }
  if (error instanceof SyntaxError) {
    return res.status(400).json({ error: 'Submit the form as JSON.' });
  }
  return next(error);
});

app.use(express.static(path.join(root, 'dist')));
app.use((_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));

app.listen(port, '0.0.0.0', () => console.log(`Cabin Trip HQ listening on ${port}`));
