// Native controls remain available if playback is blocked or motion is reduced.
const demo = document.querySelector('#demo')
const motion = matchMedia('(prefers-reduced-motion: reduce)')

if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
  let resume = true
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= 0.55) {
      if (resume && !motion.matches && demo.muted && !demo.ended) {
        demo.play().catch(error => {
          // A quick scroll can abort playback. Browser policy may require a tap.
          if (!['AbortError', 'NotAllowedError'].includes(error.name)) console.error(error)
        })
      }
    } else if (entry.intersectionRatio < 0.1 && !demo.paused) {
      demo.pause()
      resume = true
    }
  }, { threshold: [0.1, 0.55] })

  // Once playing, a pause belongs to the viewer unless we pause on exit.
  demo.addEventListener('play', () => { resume = false })
  motion.addEventListener('change', () => {
    if (motion.matches) demo.pause()
  })
  observer.observe(demo)
}
