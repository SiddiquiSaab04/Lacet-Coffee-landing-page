import type { gsap } from '../lib/scroll'

type Timeline = ReturnType<typeof gsap.timeline>
/** Adds a drink's arrival (ending at `at + d`) to the timeline. Each flavour gets its own. */
type Entrance = (tl: Timeline, drink: Element, at: number, d: number) => void

const one = (root: Element, selector: string) => root.querySelectorAll(selector)

export const entrances: Entrance[] = [
  // falls into frame and lands with weight
  (tl, el, at, d) => tl.fromTo(el, { yPercent: -150, rotate: -16 }, { yPercent: 0, rotate: 0, duration: d, ease: 'back.out(1.1)' }, at),
  // poured: revealed from the base up, the way the glass was built
  (tl, el, at, d) => tl.fromTo(el, { clipPath: 'inset(100% -20% -5% -20%)', scale: 1.22 }, { clipPath: 'inset(-10% -20% -5% -20%)', scale: 1, duration: d, ease: 'power2.inOut' }, at),
  // slid down a bar, leaning against its own momentum
  (tl, el, at, d) => tl.fromTo(el, { xPercent: 230, rotate: 13, skewX: -9 }, { xPercent: 0, rotate: 0, skewX: 0, duration: d, ease: 'expo.out' }, at),
  // pulled back from an extreme close-up
  (tl, el, at, d) => tl.fromTo(el, { scale: 5, yPercent: 60, autoAlpha: 0 }, { scale: 1, yPercent: 0, duration: d, ease: 'expo.out' }, at).to(el, { autoAlpha: 1, duration: d * 0.25 }, at),
  // opens like a flower
  (tl, el, at, d) => tl.fromTo(el, { clipPath: 'circle(0% at 50% 46%)', rotate: 55, scale: 0.7 }, { clipPath: 'circle(90% at 50% 46%)', rotate: 0, scale: 1, duration: d, ease: 'power3.out' }, at),
  // rolls in on its saucer
  (tl, el, at, d) => tl.fromTo(el, { xPercent: -240, rotate: -200 }, { xPercent: 0, rotate: 0, duration: d, ease: 'power3.out' }, at),
  // blended: slices arrive from alternating ends and lock together
  (tl, el, at, d) => {
    tl.fromTo(one(el, '.slice'), { yPercent: (i: number) => (i % 2 ? 135 : -135) }, { yPercent: 0, duration: d * 0.8, ease: 'power4.out', stagger: d * 0.05 }, at)
  },
  // tips up from the table in perspective
  (tl, el, at, d) => tl.fromTo(el, { transformPerspective: 900, transformOrigin: '50% 100%', rotateX: -95, yPercent: 35 }, { rotateX: 0, yPercent: 0, duration: d, ease: 'back.out(1.3)' }, at),
  // rises, stretched, and settles back to size
  (tl, el, at, d) => tl.fromTo(el, { yPercent: 160, scaleY: 1.5, scaleX: 0.8 }, { yPercent: 0, scaleY: 1, scaleX: 1, duration: d, ease: 'elastic.out(1,0.8)' }, at),
]

export const exits: Entrance[] = [
  (tl, el, at, d) => tl.to(el, { yPercent: 150, rotate: 10, duration: d, ease: 'power2.in' }, at),
  (tl, el, at, d) => tl.to(el, { xPercent: -210, rotate: -12, duration: d, ease: 'power2.in' }, at),
  (tl, el, at, d) => tl.to(el, { scale: 3.4, autoAlpha: 0, duration: d, ease: 'power2.in' }, at),
  (tl, el, at, d) => tl.to(el, { clipPath: 'inset(-10% -20% 105% -20%)', yPercent: -18, duration: d, ease: 'power2.in' }, at),
  (tl, el, at, d) => tl.to(el, { yPercent: -150, rotate: -14, duration: d, ease: 'power2.in' }, at),
]

/** How the two halves of a product name arrive. */
export const nameEntrances: ((tl: Timeline, name: Element, at: number, d: number) => void)[] = [
  (tl, el, at, d) => tl.fromTo(one(el, '.char'), { yPercent: 110 }, { yPercent: 0, duration: d * 0.6, ease: 'expo.out', stagger: d * 0.016 }, at),
  (tl, el, at, d) => {
    const [first, second] = el.children
    tl.fromTo(first, { xPercent: -110 }, { xPercent: 0, duration: d, ease: 'expo.out' }, at).fromTo(second, { xPercent: 110 }, { xPercent: 0, duration: d, ease: 'expo.out' }, at)
  },
  (tl, el, at, d) => tl.fromTo(one(el, '.char'), { yPercent: (i: number) => (i % 2 ? -110 : 110) }, { yPercent: 0, duration: d * 0.8, ease: 'power4.out', stagger: d * 0.01 }, at),
  (tl, el, at, d) => tl.fromTo(one(el, '.char'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: d * 0.6, ease: 'back.out(1.6)', stagger: { each: d * 0.014, from: 'center' } }, at),
]
