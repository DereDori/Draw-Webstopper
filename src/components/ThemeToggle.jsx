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
        src={`${import.meta.env.BASE_URL}img/ui/${theme === 'light' ? 'moon' : 'sun'}.svg`}
        alt=""
        width="28"
        height="28"
      />
    </button>
  )
}
