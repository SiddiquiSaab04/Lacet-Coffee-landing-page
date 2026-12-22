import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { isCalm } from './capability'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export const lenis = isCalm ? null : new Lenis({ lerp: 0.095, wheelMultiplier: 0.95 })

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export const scrollToY = (y: number, duration = 1.6) => {
  if (lenis) lenis.scrollTo(y, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo(0, y)
}

export const scrollToId = (id: string) => {
  const element = document.getElementById(id)
  if (element) scrollToY(element.getBoundingClientRect().top + window.scrollY)
}

export { gsap, ScrollTrigger }
