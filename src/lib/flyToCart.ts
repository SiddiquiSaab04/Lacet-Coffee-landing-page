import { isCalm } from './capability'
import { gsap } from './scroll'

/** Sends a small copy of the drink up to the cart, by the long way: in a zigzag. */
export const flyToCart = (image: string, from: HTMLElement) => {
  const target = document.querySelector('[data-cart-target]')
  if (!target || isCalm) return
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const ghost = Object.assign(new Image(), { src: image, alt: '' })
  ghost.className = 'ghost'
  document.body.append(ghost)
  const startX = a.left + a.width / 2
  const endX = b.left + b.width / 2
  const endY = b.top + b.height / 2
  const swing = Math.min(130, innerWidth * 0.14)
  gsap.set(ghost, { xPercent: -50, yPercent: -50, x: startX, y: a.top, scale: 0.3 })
  gsap.timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, 0)
    .to(ghost, { keyframes: { x: [startX, startX + (endX - startX) * 0.3 - swing, startX + (endX - startX) * 0.6 + swing, endX], ease: 'sine.inOut' }, duration: 0.95 }, 0.12)
    .to(ghost, { y: endY, duration: 0.95, ease: 'power1.inOut' }, 0.12)
    .to(ghost, { scale: 0.18, rotate: 24, duration: 0.4, ease: 'power2.in' }, 0.68)
}
