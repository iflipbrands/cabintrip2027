import { notionConfiguration } from '../../server/notion.js';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  const { hasToken, configuredKinds, forms, checks } = notionConfiguration();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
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
}
