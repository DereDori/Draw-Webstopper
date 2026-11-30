import { useEffect } from 'react'

export function useKeys({ onPrev, onNext, onFocusFilter, onEscape }) {
  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target
      const isTyping =
        target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement

      if (isTyping) {
        if (event.key === 'Escape') onEscape?.()
        return
      }

      switch (event.key) {
        case 'ArrowLeft':
          onPrev?.()
          break
        case 'ArrowRight':
          onNext?.()
          break
        case '/':
          event.preventDefault()
          onFocusFilter?.()
          break
        case 'Escape':
          onEscape?.()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onPrev, onNext, onFocusFilter, onEscape])
}
