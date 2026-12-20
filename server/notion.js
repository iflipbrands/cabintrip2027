const NOTION_API_URL = 'https://api.notion.com/v1/pages';
const NOTION_DATABASE_URL = 'https://api.notion.com/v1/databases';
const NOTION_VERSION = process.env.NOTION_API_VERSION || '2022-06-28';
const MAX_TEXT = 2000;
const ALLOWED_TYPES = new Set([
  'rich_text',
  'email',
  'phone_number',
  'number',
  'checkbox',
  'date',
  'select',
  'multi_select',
  'status',
  'title',
]);

const KIND_CONFIG = {
  registration: {
    id: () => process.env.NOTION_REGISTRATION_DATABASE_ID || process.env.NOTION_REGISTRATION_DATA_SOURCE_ID,
    title: () => process.env.NOTION_REGISTRATION_TITLE_PROPERTY,
    mapping: () => parseMapping(process.env.NOTION_REGISTRATION_PROPERTIES_JSON),
  },
  coordinator: {
    id: () => process.env.NOTION_COORDINATOR_DATABASE_ID || process.env.NOTION_COORDINATOR_DATA_SOURCE_ID,
    title: () => process.env.NOTION_COORDINATOR_TITLE_PROPERTY,
    mapping: () => parseMapping(process.env.NOTION_COORDINATOR_PROPERTIES_JSON),
  },
  cooking: {
    id: () => process.env.NOTION_COOKING_DATABASE_ID || process.env.NOTION_COOKING_DATA_SOURCE_ID,
    title: () => process.env.NOTION_COOKING_TITLE_PROPERTY,
    mapping: () => parseMapping(process.env.NOTION_COOKING_PROPERTIES_JSON),
  },
};

function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  error.safe = true;
  return error;
}

function parseMapping(value) {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    throw httpError('A Notion property mapping is not valid JSON.', 500);
  }
}

function isPlaceholder(value) {
  if (!value) return true;
  const text = String(value).trim();
  return !text || text.startsWith('replace_with_') || text.startsWith('secret_replace_');
}

function mappingEntries(mapping) {
  return Object.entries(mapping).flatMap(([field, rule]) => {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field) || field === 'name' || field === 'title') return [];
    const propertyName = typeof rule === 'string' ? rule.trim() : String(rule?.name || '').trim();
    const type = typeof rule === 'object' && rule?.type ? String(rule.type) : 'rich_text';
    if (!propertyName || !ALLOWED_TYPES.has(type) || type === 'title') return [];
    const label = typeof rule === 'object' && rule?.label ? String(rule.label) : field.replace(/_/g, ' ').replace(/^\w/, (char) => char.toUpperCase());
    const options = typeof rule === 'object' && Array.isArray(rule?.options) ? rule.options.map((item) => String(item)).filter(Boolean) : [];
    const source = typeof rule === 'object' && rule?.source === 'directory' ? 'directory' : '';
    return [{ field, propertyName, type, required: Boolean(typeof rule === 'object' && rule?.required), label, options, single: Boolean(typeof rule === 'object' && rule?.single), source }];
  });
}

function getConfig(kind) {
  const config = KIND_CONFIG[kind];
  if (!config) throw httpError('Unsupported form type.', 400);
  const databaseId = config.id();
  const titleProperty = String(config.title() || '').trim();
  const mapping = config.mapping();
  return {
    databaseId: isPlaceholder(databaseId) ? '' : String(databaseId).trim(),
    titleProperty,
    mapping,
    fields: mappingEntries(mapping),
  };
}

function kindReady(kind) {
  try {
    const config = getConfig(kind);
    return Boolean(config.databaseId && config.titleProperty);
  } catch {
    return false;
  }
}

function richText(content) {
  return { rich_text: [{ type: 'text', text: { content: String(content).slice(0, MAX_TEXT) } }] };
}

function toNotionProperty(value, type = 'rich_text') {
  if (value === undefined || value === null || value === '') return null;
  if (type === 'number') {
    const number = Number(value);
    return Number.isFinite(number) ? { number } : null;
  }
  if (type === 'checkbox') return { checkbox: value === true || value === 'true' || value === 'on' };
  if (type === 'date') {
    const start = String(value).slice(0, 40);
    return /^\d{4}-\d{2}-\d{2}/.test(start) ? { date: { start } } : null;
  }
  if (type === 'email') return { email: String(value).slice(0, 320) };
  if (type === 'phone_number') return { phone_number: String(value).slice(0, 100) };
  if (type === 'select') return { select: { name: String(value).slice(0, 100) } };
  if (type === 'status') return { status: { name: String(value).slice(0, 100) } };
  if (type === 'multi_select') {
    const values = Array.isArray(value) ? value : String(value).split(',');
    const options = values.map((item) => String(item).trim()).filter(Boolean).slice(0, 20).map((name) => ({ name: name.slice(0, 100) }));
    return options.length ? { multi_select: options } : null;
  }
  return richText(value);
}

function buildProperties(kind, fields) {
  const config = getConfig(kind);
  const properties = {};
  const titleValue = fields.name || fields.title;
  if (titleValue) {
    properties[config.titleProperty] = { title: [{ type: 'text', text: { content: String(titleValue).slice(0, 200) } }] };
  }
  for (const rule of config.fields) {
    if (!(rule.field in fields)) continue;
    const property = toNotionProperty(fields[rule.field], rule.type);
    if (property) properties[rule.propertyName] = property;
  }
  return properties;
}

function sanitizeText(value, max = MAX_TEXT) {
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 320;
}

function kindDiagnostics(kind) {
  const config = KIND_CONFIG[kind];
  const databaseId = config.id();
  const titleProperty = String(config.title() || '').trim();
  let mappingValid = true;
  try {
    config.mapping();
  } catch {
    mappingValid = false;
  }
  return {
    hasDatabaseId: Boolean(databaseId) && !isPlaceholder(databaseId),
    hasTitle: Boolean(titleProperty),
    mappingValid,
  };
}

export function notionConfiguration() {
  const token = process.env.NOTION_API_TOKEN;
  const hasToken = Boolean(token) && !isPlaceholder(token);
  const configuredKinds = Object.keys(KIND_CONFIG).filter((kind) => hasToken && kindReady(kind));
  const checks = Object.fromEntries(Object.keys(KIND_CONFIG).map((kind) => [kind, kindDiagnostics(kind)]));
  return {
    hasToken,
    configuredKinds,
    checks,
    forms: publicFormSchema(configuredKinds),
  };
}

export function publicFormSchema(enabledKinds = notionConfiguration().configuredKinds) {
  const forms = {};
  for (const kind of Object.keys(KIND_CONFIG)) {
    const enabled = enabledKinds.includes(kind);
    const config = enabled ? getConfig(kind) : { fields: [] };
    forms[kind] = {
      enabled,
      fields: enabled
        ? config.fields.map((field) => ({
            name: field.field,
            label: field.label,
            type: field.type,
            required: field.required,
            options: field.options,
            single: Boolean(field.single),
            source: field.source || '',
          }))
        : [],
    };
  }
  return forms;
}

export async function retrieveDatabaseSchema(kind) {
  if (!process.env.NOTION_API_TOKEN || isPlaceholder(process.env.NOTION_API_TOKEN)) {
    throw httpError('NOTION_API_TOKEN is not configured.', 500);
  }
  const config = getConfig(kind);
  if (!config.databaseId) throw httpError(`Notion database ID is not configured for ${kind}.`, 500);

  const response = await fetch(`${NOTION_DATABASE_URL}/${config.databaseId}`, {
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw httpError(body.message || `Notion API returned HTTP ${response.status}.`, response.status >= 500 ? 502 : 400);
  }

  const properties = Object.entries(body.properties || {}).map(([name, property]) => ({
    name,
    type: property?.type || 'unknown',
  }));
  const title = properties.find((property) => property.type === 'title') || null;
  return {
    kind,
    title: body.title?.map((item) => item.plain_text).join('') || '',
    titleProperty: title?.name || null,
    properties,
  };
}

export async function createNotionPage(kind, fields) {
  if (!process.env.NOTION_API_TOKEN || isPlaceholder(process.env.NOTION_API_TOKEN)) {
    throw httpError('Form submissions are not available yet.', 503);
  }
  if (!kindReady(kind)) throw httpError('Form submissions are not available yet.', 503);

  const config = getConfig(kind);
  const properties = buildProperties(kind, fields);
  if (!Object.keys(properties).length) throw httpError('No mapped Notion properties were provided.', 400);

  const response = await fetch(NOTION_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`,
      'Content-Type': 'application/json',
      'Notion-Version': NOTION_VERSION,
    },
    body: JSON.stringify({ parent: { database_id: config.databaseId }, properties }),
  });
  await response.json().catch(() => ({}));
  if (!response.ok) {
    throw httpError('Unable to save the response right now.', response.status >= 500 ? 502 : 400);
  }
  return { ok: true };
}

function directoryDatabaseId() {
  const value = process.env.NOTION_DIRECTORY_DATABASE_ID;
  return isPlaceholder(value) ? '' : String(value).trim();
}

function plainTitle(property) {
  if (!property) return '';
  if (property.type === 'title') return (property.title || []).map((item) => item.plain_text || '').join('').trim();
  if (property.type === 'rich_text') return (property.rich_text || []).map((item) => item.plain_text || '').join('').trim();
  return '';
}

export async function listDirectoryNicknames() {
  if (!process.env.NOTION_API_TOKEN || isPlaceholder(process.env.NOTION_API_TOKEN)) {
    throw httpError('The group directory is not available yet.', 503);
  }
  const databaseId = directoryDatabaseId();
  if (!databaseId) throw httpError('The group directory is not available yet.', 503);

  const nicknames = [];
  let cursor;
  do {
    const response = await fetch(`${NOTION_DATABASE_URL}/${databaseId}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`,
        'Content-Type': 'application/json',
        'Notion-Version': NOTION_VERSION,
      },
      body: JSON.stringify({
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
        filter: { property: 'Approved for Directory', checkbox: { equals: true } },
      }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw httpError('Unable to load the directory right now.', response.status >= 500 ? 502 : 400);
    for (const page of body.results || []) {
      const nickname = plainTitle(page?.properties?.['Public Nickname']);
      if (nickname) nicknames.push(nickname);
    }
    cursor = body.has_more ? body.next_cursor : undefined;
  } while (cursor);

  return [...new Set(nicknames)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
}

export async function validateSubmission(body) {
  const kind = body?.kind;
  const fields = body?.fields;
  if (!KIND_CONFIG[kind]) throw httpError('Choose a valid form type.', 400);
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw httpError('Form fields are required.', 400);

  const clean = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) continue;
    if (typeof value === 'string') clean[key] = sanitizeText(value, key === 'email' ? 320 : MAX_TEXT);
    else if (typeof value === 'number' && Number.isFinite(value)) clean[key] = value;
    else if (typeof value === 'boolean') clean[key] = value;
    else if (Array.isArray(value)) clean[key] = value.map((item) => sanitizeText(item, 100)).filter(Boolean).slice(0, 20);
  }

  if (!clean.name && !clean.title) {
    const combined = [clean.first_name, clean.last_name].filter(Boolean).join(' ').trim();
    clean.name = combined || clean.public_nickname || '';
  }
  if (!clean.name && !clean.title) throw httpError('A name is required.', 400);
  for (const [key, value] of Object.entries(clean)) {
    if ((key === 'email' || key.endsWith('_email')) && value && !isValidEmail(String(value))) {
      throw httpError('Enter a valid email address.', 400);
    }
  }

  if (kindReady(kind)) {
    const config = getConfig(kind);
    for (const field of config.fields) {
      if (field.single && typeof clean[field.field] === 'string' && clean[field.field]) {
        clean[field.field] = [clean[field.field]];
      }
      const value = clean[field.field];
      const missing = value === undefined || value === '' || (Array.isArray(value) && value.length === 0) || (field.type === 'checkbox' && field.required && value !== true);
      if (field.required && missing) {
        throw httpError('Please complete the required fields.', 400);
      }
      if (field.single && Array.isArray(value) && value.length > 1) {
        throw httpError('Choose one meal.', 400);
      }
      if (field.source === 'directory') {
        const allowed = await listDirectoryNicknames();
        if (!allowed.includes(String(value || ''))) {
          throw httpError('Choose your name from the group directory.', 400);
        }
      }
    }
  }

  return { kind, fields: clean };
}

export { httpError, KIND_CONFIG };
