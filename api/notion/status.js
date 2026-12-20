import { notionConfiguration } from '../../server/notion.js';

export default function handler(_req, res) {
  const { hasToken, configuredKinds } = notionConfiguration();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    configured: hasToken && configuredKinds.length > 0,
    configuredKinds,
    formSubmissionsEnabled: hasToken && configuredKinds.length > 0,
    message: hasToken && configuredKinds.length > 0
      ? 'Notion integration is configured for the listed form types.'
      : 'Configure the server-only Notion environment variables before accepting submissions.',
  });
}
