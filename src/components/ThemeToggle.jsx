import './ThemeToggle.css'

export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={theme === 'light' ? 'Switch to night sketchbook' : 'Switch to day sketchbook'}
      title={theme === 'light' ? 'Switch to night sketchbook' : 'Switch to day sketchbook'}
    >
      <img
        src={theme === 'light' ? '/img/ui/moon.svg' : '/img/ui/sun.svg'}
        alt=""
        width="28"
        height="28"
      />
    </button>
  )
}
