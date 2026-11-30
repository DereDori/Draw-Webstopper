import './Lightbox.css'

export default function Lightbox({ drawing, onClose, onPrev, onNext, hasPrev, hasNext }) {
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        {hasPrev && (
          <button
            type="button"
            className="lightbox__arrow lightbox__arrow--prev"
            onClick={onPrev}
            aria-label="Previous drawing"
          >
            ‹
          </button>
        )}
        <figure>
          <img src={drawing.fullUrl} alt="" />
          <figcaption className="font-hand accent">{drawing.date}</figcaption>
        </figure>
        {hasNext && (
          <button
            type="button"
            className="lightbox__arrow lightbox__arrow--next"
            onClick={onNext}
            aria-label="Next drawing"
          >
            ›
          </button>
        )}
      </div>
    </div>
  )
}
