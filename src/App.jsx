import { useMemo, useRef, useState } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import InkBackground from './components/InkBackground.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import DailyOval from './components/DailyOval.jsx'
import HistoryRail from './components/HistoryRail.jsx'
import StudiesList from './components/StudiesList.jsx'
import ResourceGrid from './components/ResourceGrid.jsx'
import Lightbox from './components/Lightbox.jsx'
import UploadPage from './components/UploadPage.jsx'
import NotFound from './components/NotFound.jsx'
import { useTheme } from './hooks/useTheme.js'
import { useHistory } from './hooks/useHistory.js'
import { useKeys } from './hooks/useKeys.js'
import resources from './data/resources.json'

const CATEGORY_PRIORITY = ['hands', 'faces', 'anatomy', 'perspective', 'color theory']

function deriveCategories(list) {
  const counts = new Map()
  for (const r of list) {
    counts.set(r.category, (counts.get(r.category) || 0) + 1)
  }
  const all = Array.from(counts.keys())
  const prioritized = CATEGORY_PRIORITY.filter((c) => all.includes(c))
  const rest = all.filter((c) => !CATEGORY_PRIORITY.includes(c)).sort()
  return [...prioritized, ...rest].map((name) => ({ name, count: counts.get(name) }))
}

function Home() {
  const [theme, toggleTheme] = useTheme()
  const { drawings, loading, error } = useHistory()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)
  const [activeKind, setActiveKind] = useState('all')
  const [filterText, setFilterText] = useState('')
  const filterInputRef = useRef(null)

  const lastIndex = Math.max(drawings.length - 1, 0)

  useKeys({
    onPrev: () => setSelectedIndex((i) => Math.min(i + 1, lastIndex)),
    onNext: () => setSelectedIndex((i) => Math.max(i - 1, 0)),
    onFocusFilter: () => filterInputRef.current?.focus(),
    onEscape: () => setLightboxOpen(false),
  })

  const categories = useMemo(() => deriveCategories(resources), [])

  const filteredResources = useMemo(() => {
    const text = filterText.trim().toLowerCase()
    return resources.filter((r) => {
      if (activeKind !== 'all' && r.kind !== activeKind) return false
      if (activeCategory && r.category !== activeCategory) return false
      if (text && !r.title.toLowerCase().includes(text)) return false
      return true
    })
  }, [activeKind, activeCategory, filterText])

  const selected = drawings[selectedIndex]

  return (
    <div className="page">
      <InkBackground />
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      <main className="layout">
        <HistoryRail
          drawings={drawings}
          loading={loading}
          error={error}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          onOpenLightbox={() => setLightboxOpen(true)}
        />
        <DailyOval />
        <StudiesList
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={(name) =>
            setActiveCategory((prev) => (prev === name ? null : name))
          }
        />
      </main>
      <ResourceGrid
        resources={filteredResources}
        activeKind={activeKind}
        onSelectKind={setActiveKind}
        filterText={filterText}
        onFilterTextChange={setFilterText}
        filterInputRef={filterInputRef}
      />
      {lightboxOpen && selected && (
        <Lightbox
          drawing={selected}
          onClose={() => setLightboxOpen(false)}
          onPrev={() => setSelectedIndex((i) => Math.min(i + 1, lastIndex))}
          onNext={() => setSelectedIndex((i) => Math.max(i - 1, 0))}
          hasPrev={selectedIndex < lastIndex}
          hasNext={selectedIndex > 0}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  )
}
