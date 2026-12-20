const NOTION_API_URL = 'https://api.notion.com/v1/pages';
const NOTION_VERSION = process.env.NOTION_API_VERSION || '2022-06-28';

const KIND_CONFIG = {
  registration: {
    id: () => process.env.NOTION_REGISTRATION_DATABASE_ID || process.env.NOTION_REGISTRATION_DATA_SOURCE_ID,
    title: () => process.env.NOTION_REGISTRATION_TITLE_PROPERTY || 'Name',
    mapping: () => parseMapping(process.env.NOTION_REGISTRATION_PROPERTIES_JSON),
  },
  coordinator: {
    id: () => process.env.NOTION_COORDINATOR_DATABASE_ID || process.env.NOTION_COORDINATOR_DATA_SOURCE_ID,
    title: () => process.env.NOTION_COORDINATOR_TITLE_PROPERTY || 'Name',
    mapping: () => parseMapping(process.env.NOTION_COORDINATOR_PROPERTIES_JSON),
  },
  cooking: {
    id: () => process.env.NOTION_COOKING_DATABASE_ID || process.env.NOTION_COOKING_DATA_SOURCE_ID,
    title: () => process.env.NOTION_COOKING_TITLE_PROPERTY || 'Name',
    mapping: () => parseMapping(process.env.NOTION_COOKING_PROPERTIES_JSON),
  },
};

function parseMapping(value) {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    throw new Error('A Notion property mapping environment variable is not valid JSON.');
  }
}

function getConfig(kind) {
  const config = KIND_CONFIG[kind];
  if (!config) throw new Error('Unsupported Notion form type.');
  const databaseId = config.id();
  if (!databaseId) throw new Error(`Notion database ID is not configured for ${kind}.`);
  return { databaseId, titleProperty: config.title(), mapping: config.mapping() };
}

function richText(content) {
  return { rich_text: [{ type: 'text', text: { content: String(content).slice(0, 2000) } }] };
}

function toNotionProperty(value, type = 'rich_text') {
  if (value === undefined || value === null || value === '') return null;
  if (type === 'number') {
    const number = Number(value);
    return Number.isFinite(number) ? { number } : null;
  }
  if (type === 'checkbox') return { checkbox: value === true || value === 'true' || value === 'on' };
  if (type === 'date') return { date: { start: String(value) } };
  if (type === 'email') return { email: String(value).slice(0, 320) };
  if (type === 'phone_number') return { phone_number: String(value).slice(0, 100) };
  return richText(value);
}

function buildProperties(kind, fields) {
  const config = getConfig(kind);
  const properties = {};
  const titleValue = fields.name || fields.title;
  if (titleValue) properties[config.titleProperty] = { title: [{ type: 'text', text: { content: String(titleValue).slice(0, 200) } }] };
  for (const [field, value] of Object.entries(fields)) {
    if (field === 'name' || field === 'title') continue;
    const rule = config.mapping[field];
    const propertyName = typeof rule === 'string' ? rule : rule?.name;
    const type = typeof rule === 'object' ? rule?.type : 'rich_text';
    if (!propertyName) continue;
    const property = toNotionProperty(value, type);
    if (property) properties[propertyName] = property;
  }
  return properties;
}

export function notionConfiguration() {
  const token = process.env.NOTION_API_TOKEN;
  const configuredKinds = Object.keys(KIND_CONFIG).filter((kind) => {
    try { return Boolean(token && getConfig(kind).databaseId); } catch { return false; }
  });
  return { hasToken: Boolean(token), configuredKinds };
}

export async function createNotionPage(kind, fields) {
  if (!process.env.NOTION_API_TOKEN) throw new Error('NOTION_API_TOKEN is not configured.');
  const config = getConfig(kind);
  const properties = buildProperties(kind, fields);
  if (!Object.keys(properties).length) throw new Error('No mapped Notion properties were provided.');

  const response = await fetch(NOTION_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`,
      'Content-Type': 'application/json',
      'Notion-Version': NOTION_VERSION,
    },
    body: JSON.stringify({ parent: { database_id: config.databaseId }, properties }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = body.message || `Notion API returned HTTP ${response.status}.`;
    const error = new Error(detail);
    error.status = response.status >= 500 ? 502 : 400;
    throw error;
  }
  return { id: body.id, url: body.url };
}

export function validateSubmission(body) {
  const kind = body?.kind;
  const fields = body?.fields;
  if (!KIND_CONFIG[kind]) throw new Error('kind must be registration, coordinator, or cooking.');
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw new Error('fields must be an object.');
  const clean = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) continue;
    if (typeof value === 'string') clean[key] = value.trim().slice(0, 2000);
    else if (typeof value === 'number' || typeof value === 'boolean') clean[key] = value;
  }
  if (!clean.name && !clean.title) throw new Error('A name is required.');
  return { kind, fields: clean };
}
