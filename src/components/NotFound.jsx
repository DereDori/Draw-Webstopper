export default function NotFound() {
  return (
    <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <div className="panel" style={{ textAlign: 'center', maxWidth: 360 }}>
        <svg viewBox="0 0 120 80" width="160" height="107" aria-hidden="true">
          <g fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round">
            <path d="M20 60 C20 30 40 20 60 20 C80 20 100 30 100 60" />
            <path d="M40 60 L36 48 M60 60 L58 44 M80 60 L84 48" />
          </g>
        </svg>
        <h1 className="font-hand">page not found</h1>
        <p className="muted">That page tore out of the sketchbook.</p>
        <a href="#/" className="accent">
          back to the page
        </a>
      </div>
    </div>
  )
}
