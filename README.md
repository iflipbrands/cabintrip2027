# Cabin Trip HQ

A portable React/Vite participant portal for the Colorado Cabin Trip 2027. The project runs from an ordinary GitHub repository and deploys to Vercel. It does not require Manus hosting, Manus databases, Manus storage, or Manus-only SDKs.

## What lives where

| Surface | What it is | What it may contain |
| --- | --- | --- |
| GitHub source | Public or shared project code | Placeholders in `.env.example` only. Never a real Notion token. |
| Vercel hosting | The deployed website and serverless API | Environment variables entered in Project Settings. |
| Backend API routes | `GET /api/health`, `GET /api/notion/status`, `POST /api/notion/submit` | Server-side Notion calls. Safe status only. |
| Notion databases | Private registration, coordinator, and cooking records | Participant data. These stay in Notion. |

The browser talks only to this site's `/api` routes. It never receives `NOTION_API_TOKEN`.

## Requirements

- Node.js 24.x. Vercel no longer accepts new deployments pinned to Node.js 20.
- A Notion internal integration with access granted to each target database.
- A GitHub repository and a Vercel Hobby/free account for this small private event.

## Local setup

```bash
npm ci
cp .env.example .env
# Put real values only in .env. Never commit .env.
npm run build
npm start
```

`npm start` serves the built site and API from `http://localhost:3000`.

`npm run dev` starts the Vite frontend only. Use `npm start` when you need to test `/api/health`, `/api/notion/status`, or form submissions.

Confirm Git is ignoring the secret file:

```bash
git check-ignore -v .env
```

## Environment variables

Enter real values only in a local `.env` file or in **Vercel Project Settings > Environment Variables**. Do not put them in source files, GitHub, or any `VITE_` variable.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NOTION_API_TOKEN` | Yes, for writes | Internal integration token. Server-only. |
| `NOTION_API_VERSION` | No | Defaults to `2022-06-28`. |
| `NOTION_REGISTRATION_DATABASE_ID` | Yes, for registration writes | Live registration database ID. |
| `NOTION_COORDINATOR_DATABASE_ID` | Yes, for coordinator writes | Live coordinator responses database ID. |
| `NOTION_COOKING_DATABASE_ID` | Yes, for cooking writes | Live cooking responses database ID. |
| `NOTION_DIRECTORY_DATABASE_ID` | Yes, for coordinator and cooking sign-ups | Live Group Directory database ID. Used to list approved public nicknames. |
| `NOTION_REGISTRATION_TITLE_PROPERTY` | Yes, for registration writes | Exact title property name from that database. |
| `NOTION_COORDINATOR_TITLE_PROPERTY` | Yes, for coordinator writes | Exact title property name from that database. |
| `NOTION_COOKING_TITLE_PROPERTY` | Yes, for cooking writes | Exact title property name from that database. |
| `NOTION_REGISTRATION_PROPERTIES_JSON` | Yes, after schema confirmation | Mapping of submitted fields to real Notion properties. |
| `NOTION_COORDINATOR_PROPERTIES_JSON` | Yes, after schema confirmation | Mapping of submitted fields to real Notion properties. |
| `NOTION_COOKING_PROPERTIES_JSON` | Yes, after schema confirmation | Mapping of submitted fields to real Notion properties. |
| `PORT` | Local only | Defaults to `3000`. Vercel sets this automatically. |

Leave the title properties and mappings empty until the live schema is confirmed. Do not guess property names.

Example mapping after inspection, using only names that actually exist:

```dotenv
NOTION_REGISTRATION_TITLE_PROPERTY=Name
NOTION_REGISTRATION_PROPERTIES_JSON={"email":{"name":"Email","type":"email"},"phone":{"name":"Phone","type":"phone_number"}}
```

Supported mapping types: `rich_text`, `email`, `phone_number`, `number`, `checkbox`, `date`, `select`, `multi_select`, `status`.

## Notion integration

1. Open [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations).
2. Create a new internal integration, or select the existing Cabin Trip integration.
3. Copy the internal integration token.
4. Paste that token only into local `.env` as `NOTION_API_TOKEN`, or into Vercel Environment Variables. Do not paste it into source code, chat, or GitHub.
5. Open each target database, choose **Connections**, and grant the integration access.
6. Copy each database ID from the database URL. A Notion database URL usually looks like `https://www.notion.so/<workspace>/<database_id>?v=...`. The public page links in `src/config.js` are page URLs and are not automatically database IDs.
7. Run `npm run inspect:notion` after the token and database IDs are in `.env`. Use the printed title property and property types to fill the mapping variables.
8. Keep the existing public Notion links unless a later change has a clear reason to replace them.

Do not create duplicate databases unless you explicitly decide to.

## Test the backend

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/notion/status
```

`GET /api/notion/status` reports whether each form type is configured. It never returns the token or other secrets.

Submit only after the schema is confirmed, and use a safe test database or a clearly labeled test record first:

```bash
curl -X POST http://localhost:3000/api/notion/submit \
  -H "Content-Type: application/json" \
  -d '{"kind":"registration","fields":{"name":"Test Participant"}}'
```

The API accepts `kind` values `registration`, `coordinator`, and `cooking`. Website forms stay hidden until status reports that form type as enabled. Do not treat forms as live until a test record appears in the intended Notion database.

The submit route:

- Accepts `POST` only
- Validates and sanitizes fields
- Rejects oversized bodies
- Uses a hidden honeypot field and a small in-memory rate limit
- Returns safe error messages
- Does not log submitted private data
- Does not return the Notion token, database IDs, or created page URLs

## Deploy to Vercel

1. Push this project to a GitHub repository. Confirm `.env` is not in the commit.
2. Import the repository into Vercel on the Hobby/free plan.
3. Keep the framework as Vite. This repo already sets `npm run build` and the `dist` output directory.
4. Add every required Notion variable in **Vercel Project Settings > Environment Variables**. Use Production for the live event. Use Preview if you want a separate test database.
5. Deploy and wait for the build to finish.
6. Test:
   - `https://YOUR-PROJECT.vercel.app/api/health`
   - `https://YOUR-PROJECT.vercel.app/api/notion/status`
7. Create one controlled test submission and confirm the record appears in the intended Notion database.
8. After changing environment variables, redeploy.

To redeploy after later GitHub changes, push to the connected branch. Vercel builds that commit automatically. You can also open the project in Vercel and choose **Deployments > Redeploy**.

## Rotate the Notion token

1. Open the integration in Notion and create a new secret, or revoke the old one and issue a replacement.
2. Update `NOTION_API_TOKEN` in local `.env` and in Vercel Environment Variables.
3. Redeploy the Vercel project.
4. Confirm `/api/notion/status` still reports the expected form types.
5. If a token was ever committed, revoke it immediately. Removing it from the latest commit is not enough.

## Other hosts

### Node host

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

Set the Notion variables in the host's secret manager.

### Docker

```bash
docker build -t cabin-trip-hq .
docker run --rm -p 3000:3000 --env-file .env cabin-trip-hq
```

Never copy a real `.env` into the image or commit it to GitHub.

## Maintenance

- Keep the exact public Notion URLs in `src/config.js`.
- Update property mappings only after checking the live Notion database schema.
- Keep Notion calls in `server/notion.js` or `api/`. Never import server code into the React bundle.
- Run `npm run build` before pushing changes.
- Test `/api/notion/status` after environment changes.

## Verification status

- Local install and production build can be checked with `npm ci` and `npm run build`.
- Live Notion writes still depend on your integration token, database access, confirmed database IDs, and confirmed property names.
- Those credentials are intentionally not included in this repository.
