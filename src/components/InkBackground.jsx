import './InkBackground.css'

/**
 * Placeholder motifs only — meant to be swapped for the user's own scanned
 * ink linework (see GLOSSARY/spec: "my own tattoo-flash / manga-sketch ink
 * linework"). Inlined (not <img>) so `currentColor` can follow the theme.
 */
export default function InkBackground() {
  return (
    <svg
      className="ink-background"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {/* speed lines */}
        <path d="M60 120 L220 100" />
        <path d="M60 150 L200 135" />
        <path d="M60 180 L180 170" />

        {/* star */}
        <path d="M1400 90 L1400 160 M1365 125 L1435 125 M1380 105 L1420 145 M1420 105 L1380 145" />

        {/* swirl */}
        <path d="M280 780 C280 740 330 740 330 780 C330 820 260 820 260 770 C260 730 340 720 350 770" />

        {/* wave */}
        <path d="M900 60 C940 20 980 100 1020 60 C1060 20 1100 100 1140 60" />

        {/* flower */}
        <circle cx="1480" cy="860" r="10" />
        <circle cx="1460" cy="840" r="10" />
        <circle cx="1500" cy="840" r="10" />
        <circle cx="1460" cy="880" r="10" />
        <circle cx="1500" cy="880" r="10" />

        {/* second swirl, lower left */}
        <path d="M120 900 C160 860 210 860 210 900 C210 940 140 940 140 900" />

        {/* screentone patch */}
        <g strokeWidth="0">
          <circle cx="760" cy="880" r="2" fill="currentColor" />
          <circle cx="780" cy="880" r="2" fill="currentColor" />
          <circle cx="800" cy="880" r="2" fill="currentColor" />
          <circle cx="760" cy="900" r="2" fill="currentColor" />
          <circle cx="780" cy="900" r="2" fill="currentColor" />
          <circle cx="800" cy="900" r="2" fill="currentColor" />
        </g>
      </g>
    </svg>
  )
}
