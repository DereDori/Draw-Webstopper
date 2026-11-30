import Panel from './Panel.jsx'
import './StudiesList.css'

export default function StudiesList({ categories, activeCategory, onSelectCategory }) {
  return (
    <Panel className="studies-list" as="section" aria-label="Studies">
      <h2 className="font-hand studies-list__title">studies</h2>
      <ul className="studies-list__items">
        {categories.map((cat) => (
          <li key={cat.name}>
            <button
              type="button"
              className={`studies-list__item ${activeCategory === cat.name ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(cat.name)}
            >
              <span>{cat.name}</span>
              <span className="muted">{cat.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
