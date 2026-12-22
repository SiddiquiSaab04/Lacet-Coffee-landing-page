import { isCalm, isTouch } from './capability'
import { gsap } from './scroll'

/** Sends one liquid ripple through an image, then removes the filter so it costs nothing at rest. */
export const ripple = (element: HTMLElement) => {
  if (isCalm || isTouch) return
  const map = document.querySelector('#ripple feDisplacementMap')
  if (!map) return
  gsap.killTweensOf(map)
  document.querySelectorAll<HTMLElement>('[data-ripple]').forEach((old) => {
    old.style.filter = ''
    delete old.dataset.ripple
  })
  element.dataset.ripple = ''
  element.style.filter = 'url(#ripple)'
  gsap.fromTo(map, { attr: { scale: 95 } }, {
    attr: { scale: 0 }, duration: 1.1, ease: 'power3.out',
    onComplete: () => {
      element.style.filter = ''
      delete element.dataset.ripple
    },
  })
}
