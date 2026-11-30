import { useRef, useState } from 'react'
import { processPhoto } from '../lib/processPhoto.js'
import './UploadPage.css'

const WORKER_URL = import.meta.env.VITE_UPLOAD_WORKER_URL
const PASSPHRASE_KEY = 'upload-passphrase'

export default function UploadPage() {
  const [passphrase, setPassphrase] = useState(
    () => localStorage.getItem(PASSPHRASE_KEY) || '',
  )
  const [unlocked, setUnlocked] = useState(() => Boolean(localStorage.getItem(PASSPHRASE_KEY)))
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  function unlock(event) {
    event.preventDefault()
    localStorage.setItem(PASSPHRASE_KEY, passphrase)
    setUnlocked(true)
  }

  function forget() {
    localStorage.removeItem(PASSPHRASE_KEY)
    setPassphrase('')
    setUnlocked(false)
  }

  async function handleFiles(fileList) {
    setBusy(true)
    for (const file of fileList) {
      try {
        const { date, full, thumb, width, height } = await processPhoto(file)
        const form = new FormData()
        form.append('passphrase', passphrase)
        form.append('date', date)
        form.append('width', String(width))
        form.append('height', String(height))
        form.append('full', full, 'full.webp')
        form.append('thumb', thumb, 'thumb.webp')

        const res = await fetch(`${WORKER_URL}/upload`, { method: 'POST', body: form })
        if (!res.ok) throw new Error(await res.text())
        const { id } = await res.json()
        setLog((lines) => [`${file.name} → ${id}`, ...lines])
      } catch (err) {
        setLog((lines) => [`${file.name} failed: ${err.message}`, ...lines])
      }
    }
    setBusy(false)
  }

  if (!unlocked) {
    return (
      <div className="upload-page upload-page--locked">
        <form onSubmit={unlock} className="panel upload-page__gate">
          <label htmlFor="passphrase">passphrase</label>
          <input
            id="passphrase"
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            autoFocus
          />
          <button type="submit">unlock</button>
        </form>
      </div>
    )
  }

  return (
    <div className="upload-page">
      <div className="panel upload-page__panel">
        <h1 className="font-hand">add a drawing</h1>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.heic,.heif"
          multiple
          capture="environment"
          disabled={busy}
          onChange={(e) => {
            const files = Array.from(e.target.files || [])
            if (files.length) handleFiles(files)
            e.target.value = ''
          }}
        />
        {busy && <p className="muted">Processing…</p>}
        <ul className="upload-page__log">
          {log.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        <button type="button" className="upload-page__forget" onClick={forget}>
          forget passphrase
        </button>
      </div>
    </div>
  )
}
