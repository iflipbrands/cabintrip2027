import { createNotionPage, validateSubmission } from '../../server/notion.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const { kind, fields } = validateSubmission(req.body);
    const result = await createNotionPage(kind, fields);
    return res.status(201).json({ ok: true, id: result.id, url: result.url });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Unable to create the Notion record.' });
  }
}
