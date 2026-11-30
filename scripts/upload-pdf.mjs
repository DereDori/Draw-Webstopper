#!/usr/bin/env node
// Wraps `gh release upload` so adding a PDF Resource is still a one-command
// step, even though PDFs live on GitHub Releases instead of the repo (30MB
// PDFs don't belong in git — see docs/adr/0001-media-storage-outside-git.md).
import { execSync } from 'node:child_process'
import { basename } from 'node:path'

const RELEASE_TAG = 'assets'

const [, , pdfPath] = process.argv
if (!pdfPath) {
  console.error('Usage: upload-pdf.mjs <path-to-pdf>')
  process.exit(1)
}

function sh(cmd) {
  return execSync(cmd, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim()
}

function ensureRelease() {
  try {
    sh(`gh release view ${RELEASE_TAG}`)
  } catch {
    sh(
      `gh release create ${RELEASE_TAG} --title "Resource assets" ` +
        `--notes "PDFs referenced by resources.json" --prerelease`,
    )
  }
}

function repoSlug() {
  const url = sh('git config --get remote.origin.url')
  const match = url.match(/[:/]([^/]+)\/([^/]+?)(\.git)?$/)
  if (!match) throw new Error(`Could not parse owner/repo from remote URL: ${url}`)
  return `${match[1]}/${match[2]}`
}

ensureRelease()
sh(`gh release upload ${RELEASE_TAG} "${pdfPath}" --clobber`)

const filename = basename(pdfPath)
const url = `https://github.com/${repoSlug()}/releases/download/${RELEASE_TAG}/${encodeURIComponent(filename)}`

console.log('\nUploaded. Add this to src/data/resources.json:\n')
console.log(
  JSON.stringify(
    {
      id: filename.replace(/\.pdf$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: 'REPLACE_ME',
      kind: 'pdf',
      category: 'REPLACE_ME',
      url,
    },
    null,
    2,
  ),
)
