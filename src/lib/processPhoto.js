import exifr from 'exifr'

const FULL_MAX_EDGE = 1600
const THUMB_MAX_EDGE = 400
const FULL_QUALITY = 0.82
const THUMB_QUALITY = 0.75

function isHeic(file) {
  return /\.hei[cf]$/i.test(file.name) || file.type === 'image/heic' || file.type === 'image/heif'
}

async function decodeToBitmap(file) {
  let sourceBlob = file
  if (isHeic(file)) {
    const heic2any = (await import('heic2any')).default
    sourceBlob = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 })
  }
  // imageOrientation: 'from-image' applies the EXIF orientation tag during decode,
  // so the canvas below never needs its own rotation math.
  return createImageBitmap(sourceBlob, { imageOrientation: 'from-image' })
}

function drawResized(bitmap, maxEdge) {
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  return canvas
}

function canvasToWebp(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('WebP encoding failed'))),
      'image/webp',
      quality,
    )
  })
}

async function readCaptureDate(file) {
  try {
    const exif = await exifr.parse(file, ['DateTimeOriginal'])
    if (exif?.DateTimeOriginal) return exif.DateTimeOriginal.toISOString().slice(0, 10)
  } catch {
    // unreadable or absent EXIF — fall back to today below
  }
  return new Date().toISOString().slice(0, 10)
}

// Re-encoding through <canvas> strips all metadata (including GPS) by construction:
// canvas pixel buffers carry no EXIF, so the WebP it produces never had any to begin with.
export async function processPhoto(file) {
  const date = await readCaptureDate(file)
  const bitmap = await decodeToBitmap(file)

  const fullCanvas = drawResized(bitmap, FULL_MAX_EDGE)
  const thumbCanvas = drawResized(bitmap, THUMB_MAX_EDGE)

  const [full, thumb] = await Promise.all([
    canvasToWebp(fullCanvas, FULL_QUALITY),
    canvasToWebp(thumbCanvas, THUMB_QUALITY),
  ])

  return { date, full, thumb, width: fullCanvas.width, height: fullCanvas.height }
}
