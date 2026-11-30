# Draw-Webstopper

My stop before jumping into my drawing excerceses.

A sketchbook-styled personal site: a History of drawing photos, Studies (art-practice
resources grouped by category), and a Daily oval that currently just links out to
line-of-action.com / quickposes.com.

See `GLOSSARY.md` for the project's vocabulary and `docs/adr/` for why media storage
works the way it does.

## Architecture at a glance

- The site itself is a static React/Vite build deployed to GitHub Pages.
- Drawing photos and thumbnails live in **Cloudflare R2**, not the repo. The site fetches
  `manifest.json` from R2 at runtime, so a new upload shows up without a rebuild.
- Study PDFs live on **GitHub Releases** (tag `assets`), not the repo.
- A small **Cloudflare Worker** is the only thing that can write to R2. The hidden
  `/upload` page processes photos client-side (HEIC decode, resize, strip metadata) and
  POSTs the result to the Worker, gated by a passphrase.

Why none of this lives in the repo: `docs/adr/0001-media-storage-outside-git.md`.

## One-time setup

1. **Cloudflare R2**
   - Create a bucket named `draw-webstopper` (or update the name everywhere it's referenced).
   - Enable public access (the `r2.dev` subdomain is fine) and note the public URL.
   - Create an R2 API token (Account → R2 → Manage API tokens) with read/write access —
     used only by `scripts/manage-history.mjs`, run locally, never by the Worker.

2. **Cloudflare Worker** (`worker/`)
   ```sh
   cd worker
   npm install
   npx wrangler secret put UPLOAD_PASSPHRASE   # pick a real passphrase
   ```
   Edit `wrangler.toml`'s `ALLOWED_ORIGIN` to your GitHub Pages origin
   (`https://<username>.github.io`), then:
   ```sh
   npm run deploy
   ```
   Note the deployed Worker URL.

3. **Repo variables** (Settings → Secrets and variables → Actions → Variables), used by
   the build workflow:
   - `VITE_R2_PUBLIC_URL` — the R2 public URL from step 1
   - `VITE_UPLOAD_WORKER_URL` — the Worker URL from step 2

4. **GitHub Pages**: Settings → Pages → Source → GitHub Actions.

5. **GitHub Releases**: nothing to pre-create — `scripts/upload-pdf.mjs` creates the
   `assets` release on first use. Just make sure `gh auth login` has been run locally.

## Day to day

- **Add a drawing**: open `/#/upload` on your phone or laptop, enter the passphrase once,
  pick a photo. It uploads straight to R2 and appears on the site immediately.
- **Fix a wrong date or delete a photo**: run `scripts/manage-history.mjs` locally (needs
  the `.env` vars from `.env.example` — real R2 credentials, not the Worker passphrase).
  ```sh
  node scripts/manage-history.mjs list
  node scripts/manage-history.mjs rename 2026-01-05-1 2026-01-06
  node scripts/manage-history.mjs delete 2026-01-05-1
  ```
- **Add a PDF resource**: `node scripts/upload-pdf.mjs path/to/file.pdf`, then paste the
  printed entry into `src/data/resources.json`.
- **Add a tool/challenge/to-copy resource**: just add an entry to `src/data/resources.json`
  directly — no script needed.

## Local development

```sh
npm install
npm run dev
```

Needs `VITE_R2_PUBLIC_URL` and `VITE_UPLOAD_WORKER_URL` set (copy `.env.example` to
`.env.local`) to see real History data and to test uploads against a real Worker.

Resource previews (`npm run previews`) need Playwright's Chromium (`npx playwright install
chromium`) and, for PDF-page rendering, system libs for `node-canvas` (on Debian/Ubuntu:
`libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`).

## Still placeholder

The ink background, favicon, and sun/moon toggle doodles are rough stand-ins — swap
`public/img/bg/ink-background.svg` (inlined in `InkBackground.jsx`) and the files in
`public/img/ui/` for your own scanned artwork whenever it's ready.
