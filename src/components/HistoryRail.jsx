import Panel from './Panel.jsx'
import './HistoryRail.css'

export default function HistoryRail({
  drawings,
  loading,
  error,
  selectedIndex,
  onSelect,
  onOpenLightbox,
}) {
  const selected = drawings[selectedIndex]

  return (
    <Panel className="history-rail" as="section" aria-label="History">
      <div className="history-rail__preview-wrap">
        {loading && <p className="muted">Loading history…</p>}
        {!loading && error && <p className="muted">History is unavailable right now.</p>}
        {!loading && !error && !selected && (
          <p className="muted">No drawings yet — upload the first one.</p>
        )}
        {selected && (
          <button
            type="button"
            className="history-rail__preview"
            onClick={onOpenLightbox}
            aria-label={`Open ${selected.date} in lightbox`}
          >
            <img
              src={selected.fullUrl}
              alt=""
              loading="lazy"
              width={selected.width || 1600}
              height={selected.height || 1200}
            />
            <span className="history-rail__date font-hand accent">{selected.date}</span>
          </button>
        )}
      </div>
      <hr className="rule" />
      <div className="history-rail__thumbs">
        {drawings.map((d, i) => (
          <button
            key={d.id}
            type="button"
            className={`history-rail__thumb ${i === selectedIndex ? 'is-selected' : ''}`}
            onClick={() => onSelect(i)}
            aria-label={`Show drawing from ${d.date}`}
          >
            <img src={d.thumbUrl} alt="" loading="lazy" width="80" height="80" />
          </button>
        ))}
      </div>
    </Panel>
  )
}
