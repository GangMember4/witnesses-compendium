# Witnesses — The Compendium

Read-only archive of 100 hand-drawn 1/1 pixel eyes. Static site. No database, no wallet, no secrets.

The drawing is the brief. Each Witness holds a fixed specialization matched to its visual theme. The holder controls that Witness agent and shares in the value it generates.

**97 / 100 observed.** Slots 097, 099, and 100 remain unrevealed.

## Deploy on Vercel

This folder is the site. Vercel should detect a static project (no build).

```bash
npx vercel --prod --yes
```

Or import the GitHub repo in the Vercel dashboard. Framework preset: **Other**. Root directory: `.`  Output: leave empty (serves `index.html`).

No environment variables. Do not add a database.

## Custom domain

1. Vercel → the project → **Settings → Domains**
2. Add the domain
3. Point DNS to the records Vercel shows (usually a CNAME to `cname.vercel-dns.com`, or A records)

That is the only step that needs a person after this repo is live.

## Local

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173`.
