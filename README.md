# Cabin Trip HQ

A portable React/Vite participant portal for the Colorado Cabin Trip 2027. The project is designed to run from an ordinary GitHub repository and deploy to Vercel, Netlify, Docker, or any Node-compatible host. It does not require Manus hosting, Manus databases, Manus storage, or Manus-only SDKs.

## What is included

- Responsive React/Vite frontend with client-side routes for the trip portal.
- Local, self-contained visual styling; no Manus asset paths.
- Independent Node/Express server for local and Docker deployments.
- Vercel serverless API routes under `api/`.
- Server-only Notion REST integration for status checks and optional record creation.
- `.env.example` with placeholders only.
- Vercel routing/security headers and Dockerfile.

Notion remains the source of truth for the supplied public links. The portal does not expose the Notion token to browser code.

## Requirements

- Node.js 20 LTS or newer (Node 18 may work locally, but Node 20 is recommended because it provides the current built-in `fetch` runtime used by the API).
- A Notion internal integration with access explicitly granted to the databases you want to write to.
- A GitHub repository and, optionally, a Vercel account.

## Run locally

```bash
npm install
cp .env.example .env
# Edit .env with real server-only Notion values when you are ready.
npm run dev
```

The Vite development server runs on `http://localhost:3000`. The Vite frontend does not proxy API calls by default; use the production-style server to test the backend locally:

```bash
npm run build
npm start
```

That serves the built site and API from `http://localhost:3000`.

## Configure Notion securely

1. In Notion, create an internal integration and copy its token.
2. Open each target database and use **Connections** to grant that integration access.
3. Copy the database IDs into `.env` as `NOTION_*_DATABASE_ID`.
4. Confirm the title property name for each database. It is `Name` by default.
5. Set the `NOTION_*_PROPERTIES_JSON` values to match the actual property names and types in each database. Do not invent property names. Example:

```dotenv
NOTION_REGISTRATION_TITLE_PROPERTY=Name
NOTION_REGISTRATION_PROPERTIES_JSON={"email":{"name":"Email","type":"email"},"city":{"name":"City","type":"rich_text"},"guests":{"name":"Guests","type":"number"}}
```

The API accepts `POST /api/notion/submit` with this shape:

```json
{
  "kind": "registration",
  "fields": {
    "name": "Example participant",
    "email": "person@example.com",
    "city": "Denver",
    "guests": 2
  }
}
```

The `kind` values are `registration`, `coordinator`, and `cooking`. Only fields with a configured mapping are sent to Notion. The token is read only by the server from `NOTION_API_TOKEN`; it is never bundled into the frontend.

Check configuration without revealing any secret:

```bash
curl http://localhost:3000/api/notion/status
```

The current UI intentionally continues to link participants to the exact supplied Notion pages rather than presenting a public form. This avoids claiming that writes are live until you have verified the real database schemas and permissions. If you later add a form, submit to `/api/notion/submit` rather than calling Notion from the browser.

## Deploy to Vercel

1. Create a new GitHub repository and push this folder.
2. Import the repository into Vercel.
3. Keep the detected framework as Vite. The repository already includes `vercel.json` with `npm run build` and `dist` output settings.
4. Add the server-only environment variables from `.env.example` in Vercel Project Settings > Environment Variables. Do not add the token as a `VITE_` variable.
5. Deploy. Vercel serves the static frontend and the two API routes:
   - `GET /api/notion/status`
   - `POST /api/notion/submit`

You can use Vercel's Preview environment for a safe test database, then add Production values separately. After changing environment variables, redeploy.

## Deploy elsewhere

### Node host

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

Set `PORT` and the Notion variables in the host's secret/environment-variable manager. Put a reverse proxy or managed HTTPS certificate in front of the Node process in production.

### Docker

```bash
docker build -t cabin-trip-hq .
docker run --rm -p 3000:3000 --env-file .env cabin-trip-hq
```

Never copy a real `.env` into the image or commit it to GitHub.

## GitHub checklist

```bash
git init
git add .
git commit -m "Prepare independent Cabin Trip HQ deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```

The `.gitignore` excludes `.env`, `node_modules`, build output, Vercel metadata, and coverage files. Commit `.env.example`, but never `.env` or a real token. If a token is ever committed, revoke it in Notion immediately and create a replacement.

## Maintenance

- Keep the exact public Notion URLs in `src/config.js`.
- Update property mappings only after checking the live Notion database schema.
- Keep Notion calls in `server/notion.js` or `api/`; never import server code into the React bundle.
- Run `npm run build` before pushing changes.
- Test `/api/notion/status` after environment changes and create a test record only in a safe test database first.
- Use the normal Git history in your own repository; no Manus account or runtime is needed.

## Verification status

The source is independent of Manus hosting and storage paths. The Notion integration is implemented as a standard server-side REST client, but live record creation still depends on your own Notion integration token, database access grants, database IDs, property names, and mappings. Those credentials are intentionally not included in this download.
