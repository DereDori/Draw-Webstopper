import { useEffect, useState } from 'react'

const R2_BASE = import.meta.env.VITE_R2_PUBLIC_URL

export function useHistory() {
  const [drawings, setDrawings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!R2_BASE) {
      setLoading(false)
      setError('VITE_R2_PUBLIC_URL is not configured')
      return
    }

    let cancelled = false

    fetch(`${R2_BASE}/manifest.json`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`manifest fetch failed: ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        const sorted = [...(data.drawings || [])]
          .sort((a, b) => b.id.localeCompare(a.id))
          .map((d) => ({
            ...d,
            fullUrl: `${R2_BASE}/${d.full}`,
            thumbUrl: `${R2_BASE}/${d.thumb}`,
          }))
        setDrawings(sorted)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { drawings, loading, error }
}
