import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createNotionPage, notionConfiguration, validateSubmission } from './notion.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/notion/status', (_req, res) => {
  const { hasToken, configuredKinds } = notionConfiguration();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    configured: hasToken && configuredKinds.length > 0,
    configuredKinds,
    formSubmissionsEnabled: hasToken && configuredKinds.length > 0,
    message: hasToken && configuredKinds.length > 0
      ? 'Notion integration is configured for the listed form types.'
      : 'Configure the server-only Notion environment variables before accepting submissions.',
  });
});
app.post('/api/notion/submit', async (req, res) => {
  try {
    const { kind, fields } = validateSubmission(req.body);
    const result = await createNotionPage(kind, fields);
    res.status(201).json({ ok: true, id: result.id, url: result.url });
  } catch (error) {
    res.status(Number.isInteger(error.status) ? error.status : 400).json({ error: error.message || 'Unable to create the Notion record.' });
  }
});

app.use(express.static(path.join(root, 'dist')));
app.use((_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));

app.listen(port, '0.0.0.0', () => console.log(`Cabin Trip HQ listening on ${port}`));
