#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas } from 'canvas'
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'
import { chromium } from 'playwright'
import sharp from 'sharp'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const RESOURCES_PATH = join(ROOT, 'src/data/resources.json')
const PREVIEWS_DIR = join(ROOT, 'public/previews')
const FORCE = process.argv.includes('--force')

if (!existsSync(PREVIEWS_DIR)) mkdirSync(PREVIEWS_DIR, { recursive: true })

async function renderPdfPage1(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch PDF: ${res.status} ${url}`)
  const data = new Uint8Array(await res.arrayBuffer())
  const pdf = await pdfjsLib.getDocument({ data }).promise
  const page = await pdf.getPage(1)
  const viewport = page.getViewport({ scale: 1.5 })
  const canvas = createCanvas(viewport.width, viewport.height)
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
  return canvas.toBuffer('image/png')
}

async function screenshotWebsite(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 20000 })
    return await page.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 800 } })
  } finally {
    await page.close()
  }
}

async function main() {
  const resources = JSON.parse(readFileSync(RESOURCES_PATH, 'utf8'))
  const pending = resources.filter((r) => {
    if (r.preview) return false
    const outPath = join(PREVIEWS_DIR, `${r.id}.webp`)
    return FORCE || !existsSync(outPath)
  })

  if (pending.length === 0) {
    console.log('No previews need generating.')
    return
  }

  const needsBrowser = pending.some((r) => r.kind !== 'pdf')
  const browser = needsBrowser ? await chromium.launch() : null

  try {
    for (const resource of pending) {
      const outPath = join(PREVIEWS_DIR, `${resource.id}.webp`)
      try {
        const buffer =
          resource.kind === 'pdf'
            ? await renderPdfPage1(resource.url)
            : await screenshotWebsite(browser, resource.url)
        await sharp(buffer).resize({ width: 640 }).webp({ quality: 82 }).toFile(outPath)
        console.log(`Generated preview for ${resource.id}`)
      } catch (err) {
        console.error(`Skipping ${resource.id}: ${err.message}`)
      }
    }
  } finally {
    await browser?.close()
  }
}

main()
