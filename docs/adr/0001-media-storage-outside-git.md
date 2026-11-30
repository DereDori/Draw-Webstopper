---
status: accepted
---

# Store Drawings and PDFs outside git, uploaded through a Worker gateway

## Context

GitHub Pages on a personal (non-org) account can never be made private — there is no access-restriction option outside GitHub Enterprise Cloud. Combined with the fact that anything ever committed to a repo stays permanently recoverable from git history (even after being deleted or overwritten, short of a history rewrite plus force-push, and forks can retain it regardless), committing raw photo uploads straight to the repo would permanently leak GPS EXIF data the moment a file was first pushed — stripping it in a later commit is too late. Separately, the repo was never going to scale to years of daily photos plus ~30MB study PDFs: GitHub has a hard 100MB-per-file limit, and a repo's clone size only grows as binary history accumulates, since deleted blobs never truly leave it.

## Decision

Drawings are processed client-side in the browser (EXIF strip, auto-rotate, resize, WebP encode) *before* they ever leave the device, then POSTed to a small Cloudflare Worker that is the only thing holding real Cloudflare R2 write credentials and is gated by a passphrase checked on every request. The site's History reads a `manifest.json` fetched from R2 at runtime (not a build-time `import.meta.glob`), so a new upload appears without a rebuild. PDFs go to GitHub Releases instead of R2 — GitHub already gives generous per-asset limits and bandwidth for free, so a second storage account isn't worth it just for a few dozen PDFs. Fixing or deleting a History entry after the fact goes through a separate local-only script using real R2 credentials directly — never exposed through the public Worker.

## Considered Options

- **Backblaze B2**: free egress only applies through its Bandwidth Alliance partnership, which requires routing through a CDN (Cloudflare/Fastly/bunny.net) — more setup for the same outcome Cloudflare R2 gives for free on its own.
- **Cloudinary**: free tier draws storage *and* bandwidth from one shared 25-credit/month pool; an indefinitely-growing photo archive plus visitor traffic would exhaust it within a year or two.
- **Keep committing processed images to the repo**: rejected outright — still hits the 100MB/file ceiling on PDFs, and repo clone size grows forever regardless of later deletions.

## Consequences

- The repo is no longer the single source of truth for Drawings or Resource PDFs — R2 and GitHub Releases are. A bare repo clone no longer reconstructs the site's content.
- The site gained a runtime dependency on R2 being reachable (`manifest.json` fetch) that a purely static, build-time site wouldn't have had.
- Three separately-scoped credentials now exist, each minimal for its own job: the Worker's shared passphrase (photo upload only, lowest privilege, public-facing), real R2 keys (local-only History management), and the `gh` CLI session (local-only PDF uploads).
