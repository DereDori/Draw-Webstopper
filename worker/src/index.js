const MANIFEST_KEY = 'manifest.json'

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders })
    }

    const url = new URL(request.url)
    if (request.method !== 'POST' || url.pathname !== '/upload') {
      return new Response('Not found', { status: 404, headers: corsHeaders })
    }

    try {
      const form = await request.formData()
      const passphrase = form.get('passphrase')
      if (!passphrase || passphrase !== env.UPLOAD_PASSPHRASE) {
        return new Response('Unauthorized', { status: 401, headers: corsHeaders })
      }

      const date = form.get('date')
      const full = form.get('full')
      const thumb = form.get('thumb')
      const width = Number(form.get('width')) || undefined
      const height = Number(form.get('height')) || undefined

      if (!date || !full || !thumb) {
        return new Response('Missing fields', { status: 400, headers: corsHeaders })
      }

      const id = await nextId(env, date)
      const fullKey = `history/${id}.webp`
      const thumbKey = `history/${id}.thumb.webp`

      await env.BUCKET.put(fullKey, await full.arrayBuffer(), {
        httpMetadata: { contentType: 'image/webp' },
      })
      await env.BUCKET.put(thumbKey, await thumb.arrayBuffer(), {
        httpMetadata: { contentType: 'image/webp' },
      })

      await addToManifest(env, { id, date, full: fullKey, thumb: thumbKey, width, height })

      return new Response(JSON.stringify({ ok: true, id }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    } catch (err) {
      return new Response(`Upload failed: ${err.message}`, { status: 500, headers: corsHeaders })
    }
  },
}

async function nextId(env, date) {
  const listed = await env.BUCKET.list({ prefix: `history/${date}-` })
  let maxN = 0
  for (const obj of listed.objects) {
    const match = obj.key.match(/history\/\d{4}-\d{2}-\d{2}-(\d+)(\.thumb)?\.webp$/)
    if (match) maxN = Math.max(maxN, Number(match[1]))
  }
  return `${date}-${maxN + 1}`
}

async function addToManifest(env, entry) {
  const existing = await env.BUCKET.get(MANIFEST_KEY)
  const manifest = existing ? await existing.json() : { drawings: [] }
  manifest.drawings.push(entry)
  await env.BUCKET.put(MANIFEST_KEY, JSON.stringify(manifest), {
    httpMetadata: { contentType: 'application/json' },
  })
}
