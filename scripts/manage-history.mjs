#!/usr/bin/env node
// Local-only admin tool: uses real R2 credentials directly, never the Worker's
// passphrase. Fixes/removes History entries the Worker's upload-only endpoint
// deliberately can't touch. See docs/adr/0001-media-storage-outside-git.md.
import {
  S3Client,
  ListObjectsV2Command,
  CopyObjectCommand,
  DeleteObjectCommand,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
  console.error(
    'Missing R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET env vars.',
  )
  process.exit(1)
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
})

const ID_RE = /^history\/(\d{4}-\d{2}-\d{2}-\d+)(\.thumb)?\.webp$/

async function listHistoryKeys() {
  const keys = []
  let token
  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: R2_BUCKET,
        Prefix: 'history/',
        ContinuationToken: token,
      }),
    )
    for (const obj of res.Contents || []) keys.push(obj.Key)
    token = res.NextContinuationToken
  } while (token)
  return keys
}

async function readManifest() {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: 'manifest.json' }))
    return JSON.parse(await res.Body.transformToString())
  } catch {
    return { drawings: [] }
  }
}

async function writeManifest(manifest) {
  await s3.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: 'manifest.json',
      Body: JSON.stringify(manifest, null, 2),
      ContentType: 'application/json',
    }),
  )
}

function nextFreeIndex(ids, date) {
  const used = ids
    .filter((id) => id.startsWith(`${date}-`))
    .map((id) => Number(id.slice(date.length + 1)))
  return (used.length ? Math.max(...used) : 0) + 1
}

async function regenerateManifest(dimensionsById) {
  const keys = await listHistoryKeys()
  const byId = new Map()
  for (const key of keys) {
    const match = key.match(ID_RE)
    if (!match) continue
    const [, id, isThumb] = match
    const entry = byId.get(id) || { id, date: id.slice(0, 10) }
    if (isThumb) entry.thumb = key
    else entry.full = key
    byId.set(id, entry)
  }
  const drawings = Array.from(byId.values())
    .filter((e) => e.full && e.thumb)
    .map((e) => ({ ...e, ...(dimensionsById.get(e.id) || {}) }))
    .sort((a, b) => a.id.localeCompare(b.id))
  await writeManifest({ drawings })
  return drawings
}

async function dimensionLookup() {
  const manifest = await readManifest()
  return new Map(manifest.drawings.map((d) => [d.id, { width: d.width, height: d.height }]))
}

async function cmdList() {
  const manifest = await readManifest()
  for (const d of manifest.drawings) console.log(`${d.id}  ${d.full}`)
}

async function cmdDelete(id) {
  await s3.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: `history/${id}.webp` }))
  await s3.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: `history/${id}.thumb.webp` }))
  const dims = await dimensionLookup()
  dims.delete(id)
  await regenerateManifest(dims)
  console.log(`Deleted ${id}`)
}

async function cmdRename(id, newDate) {
  const existingIds = (await listHistoryKeys()).map((k) => k.match(ID_RE)?.[1]).filter(Boolean)
  const newId = `${newDate}-${nextFreeIndex(existingIds, newDate)}`

  await s3.send(
    new CopyObjectCommand({
      Bucket: R2_BUCKET,
      Key: `history/${newId}.webp`,
      CopySource: `${R2_BUCKET}/history/${id}.webp`,
    }),
  )
  await s3.send(
    new CopyObjectCommand({
      Bucket: R2_BUCKET,
      Key: `history/${newId}.thumb.webp`,
      CopySource: `${R2_BUCKET}/history/${id}.thumb.webp`,
    }),
  )
  await s3.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: `history/${id}.webp` }))
  await s3.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: `history/${id}.thumb.webp` }))

  const dims = await dimensionLookup()
  const oldDims = dims.get(id)
  dims.delete(id)
  if (oldDims) dims.set(newId, oldDims)
  await regenerateManifest(dims)
  console.log(`Renamed ${id} → ${newId}`)
}

const [, , command, ...args] = process.argv

switch (command) {
  case 'list':
    await cmdList()
    break
  case 'delete':
    if (!args[0]) throw new Error('Usage: manage-history.mjs delete <id>')
    await cmdDelete(args[0])
    break
  case 'rename':
    if (!args[0] || !args[1]) {
      throw new Error('Usage: manage-history.mjs rename <id> <new-date YYYY-MM-DD>')
    }
    await cmdRename(args[0], args[1])
    break
  default:
    console.log('Usage: manage-history.mjs <list|delete|rename> [args]')
    process.exit(command ? 1 : 0)
}
