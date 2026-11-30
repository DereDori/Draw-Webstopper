import Panel from './Panel.jsx'
import './ResourceGrid.css'

const KINDS = ['all', 'pdf', 'tool', 'challenge', 'to-copy']

export default function ResourceGrid({
  resources,
  activeKind,
  onSelectKind,
  filterText,
  onFilterTextChange,
  filterInputRef,
}) {
  return (
    <section className="resource-section" aria-label="Resources">
      <div className="resource-section__controls">
        <div className="resource-section__chips">
          {KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              className={`chip ${activeKind === kind ? 'is-active' : ''}`}
              onClick={() => onSelectKind(kind)}
            >
              {kind}
            </button>
          ))}
        </div>
        <input
          ref={filterInputRef}
          type="text"
          className="resource-section__filter"
          placeholder="filter resources ( / )"
          value={filterText}
          onChange={(e) => onFilterTextChange(e.target.value)}
        />
      </div>

      <div className="resource-grid">
        {resources.map((r) => (
          <a
            key={r.id}
            className="panel resource-card"
            href={r.url}
            target="_blank"
            rel="noreferrer"
          >
            {r.preview ? (
              <img src={r.preview} alt="" loading="lazy" width="160" height="120" />
            ) : (
              <div className="resource-card__placeholder placeholder-tone" />
            )}
            <span className="resource-card__title font-hand">{r.title}</span>
            <span className="resource-card__meta muted">
              {r.kind} · {r.category}
            </span>
          </a>
        ))}
        {resources.length === 0 && <p className="muted">No resources match that filter.</p>}
      </div>
    </section>
  )
}
