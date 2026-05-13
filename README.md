# OrgCRM — Deployment Guide

A single-file CRM for attendance tracking, project management, leave requests,
task assignment, and AI-powered insights.

---

## Files in this package

```
orgcrm/
├── index.html                  ← The entire CRM (open this locally to test)
├── netlify.toml                ← Netlify config (publish + function routing)
├── netlify/
│   └── functions/
│       └── ai.js               ← Netlify serverless proxy for AI insights
├── api/
│   └── ai.js                   ← Vercel serverless proxy for AI insights
├── vercel.json                 ← Vercel config
└── README.md                   ← This file
```

---

## Option A — Deploy to Netlify (recommended, easiest)

### Step 1 — Get an Anthropic API key
1. Go to https://console.anthropic.com
2. Create an account and generate an API key under API Keys.
3. Copy the key (starts with `sk-ant-…`).

### Step 2 — Deploy
**Drag-and-drop (no Git needed):**
1. Zip this entire `orgcrm` folder.
2. Go to https://app.netlify.com/drop
3. Drag the zip onto the page — it deploys instantly.

**Via GitHub (recommended for ongoing use):**
1. Push this folder to a GitHub repo.
2. Go to https://app.netlify.com → "Add new site" → "Import from Git".
3. Select your repo. Build settings are auto-detected from `netlify.toml`.
4. Click "Deploy site".

### Step 3 — Add your API key
1. In Netlify dashboard → your site → **Site configuration → Environment variables**.
2. Click "Add variable":
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from Step 1
3. Click Save, then **Deploys → Trigger deploy → Deploy site** to apply.

Your CRM is now live at `https://your-site-name.netlify.app` with AI insights working.

---

## Option B — Deploy to Vercel

### Step 1 — Get an Anthropic API key
Same as Netlify Step 1 above.

### Step 2 — Deploy
1. Push this folder to a GitHub repo.
2. Go to https://vercel.com → "Add New Project" → import your repo.
3. Vercel auto-detects `vercel.json`. Click "Deploy".

### Step 3 — Add your API key
1. In Vercel dashboard → your project → **Settings → Environment Variables**.
2. Add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your key
   - Environment: Production (and Preview if you want)
3. Go to **Deployments → Redeploy** to apply.

---

## Option C — Open locally (no AI)

Just open `index.html` in any browser. Everything works except AI insights
(which needs the serverless proxy). All data is saved to `localStorage`.

---

## Connecting AI insights after deploy

The CRM is pre-configured to call `/api/ai` — this matches both the Netlify
redirect (`netlify.toml`) and the Vercel route (`vercel.json`), so AI insights
work automatically once you set the environment variable.

If you ever want to use a custom domain or a different backend URL, find this
line near the top of `index.html` and update it:

```js
const AI_ENDPOINT = '/api/ai';
```

---

## Customising the CRM

| What to change | Where |
|---|---|
| Organisation name | Search "OrgCRM" in `index.html`, update the `<h1>` |
| Default team members | Find `let state = {` in `index.html`, edit the `members` array |
| Default projects | Edit the `projects` array in the same `state` object |
| AI model | Change `claude-sonnet-4-20250514` in the proxy file |
| Add departments | Search "Engineering" options in `index.html` and add more `<option>` tags |

---

## Data & privacy

- All CRM data is stored in the **browser's `localStorage`** — it stays on the
  user's device and is never sent anywhere except when the AI feature is used.
- When AI insights are queried, attendance, project, task, and leave data is
  sent to the serverless function and then to Anthropic's API. No data is
  persisted server-side.
- For a multi-user setup with a shared database, you would replace `localStorage`
  with a backend (e.g. Supabase, PlanetScale, or a simple JSON API).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| AI says "Could not reach endpoint" | Check `ANTHROPIC_API_KEY` is set and redeployed |
| Blank page locally | Open via a local server (`npx serve .`) not file:// |
| Data lost after reopen | Make sure cookies/localStorage aren't blocked in your browser |
| Function logs | Netlify: Functions tab in dashboard · Vercel: Logs tab |
