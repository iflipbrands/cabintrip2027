import 'dotenv/config';
import { KIND_CONFIG, retrieveDatabaseSchema } from '../server/notion.js';

function missing(name) {
  const value = process.env[name];
  return !value || String(value).includes('replace_with_') || String(value).includes('secret_replace_');
}

if (missing('NOTION_API_TOKEN')) {
  console.error('Add NOTION_API_TOKEN to your local .env file, then run npm run inspect:notion.');
  process.exit(1);
}

const kinds = Object.keys(KIND_CONFIG);
let failed = false;

for (const kind of kinds) {
  try {
    const schema = await retrieveDatabaseSchema(kind);
    console.log(`\n${kind}`);
    console.log(`Database title: ${schema.title || '(untitled)'}`);
    console.log(`Title property: ${schema.titleProperty || '(none found)'}`);
    console.log('Properties:');
    for (const property of schema.properties) {
      console.log(`- ${property.name} (${property.type})`);
    }
  } catch (error) {
    failed = true;
    console.error(`\n${kind}: ${error.message}`);
  }
}

if (failed) {
  console.error('\nGrant the Notion integration access to each database, confirm the database IDs, and try again.');
  process.exit(1);
}

console.log('\nCopy the exact title property names and property types into .env. Do not guess.');
