import './DailyOval.css'

const PRACTICE_LINKS = [
  { label: 'Line of Action', url: 'https://line-of-action.com/' },
  { label: 'Quick Poses', url: 'https://quickposes.com/' },
]

export default function DailyOval() {
  return (
    <div className="daily-oval">
      <span className="daily-oval__label font-hand">draw something</span>
      <div className="daily-oval__links">
        {PRACTICE_LINKS.map((link) => (
          <a
            key={link.url}
            className="daily-oval__link"
            href={link.url}
            target="_blank"
            rel="noreferrer"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  )
}
