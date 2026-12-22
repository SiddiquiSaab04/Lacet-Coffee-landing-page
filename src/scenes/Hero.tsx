import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { Magnetic } from '../components/Magnetic'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { Chars } from '../components/Text'
import { has3D, isCalm } from '../lib/capability'
import { live } from '../lib/journey'
import { gsap, scrollToId } from '../lib/scroll'

const lines = ['Take the', 'long way', 'down']

/** Set twice, in register: solid behind the cup, outline in front of it. */
const Headline = ({ isOutline = false }: { isOutline?: boolean }) => {
  const Tag = isOutline ? 'div' : 'h1'
  return (
    <Tag className={`hero-title ${isOutline ? 'outline' : ''}`} aria-hidden={isOutline || undefined}>
      {lines.map((line, i) => (
        <span className={`hero-line hero-line-${i}`} key={line}><Chars>{line}</Chars></span>
      ))}
    </Tag>
  )
}

export const Hero = ({ isOpen }: { isOpen: boolean }) => {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (isCalm) {
        live.intro = 1
        return
      }
      gsap.set('.hero-title .char', { yPercent: 118, rotate: 9 })
      gsap.set('.hero-foot > *', { autoAlpha: 0 })
      if (!has3D) gsap.set('.hero-still', { autoAlpha: 0 })
      if (!isOpen) return
      const drop = gsap.timeline()
      drop
        .to(live, { intro: 1, duration: 2.5, ease: 'expo.out' }, 0.05)
        
      if (!has3D) drop.fromTo('.hero-still', { autoAlpha: 1, yPercent: -130, rotate: -14 }, { yPercent: 0, rotate: 0, duration: 2.1, ease: 'expo.out' }, 0.05)
      for (const layer of ['h1.hero-title', 'div.hero-title'])
        lines.forEach((_, i) => drop.to(`${layer} .hero-line-${i} .char`, { yPercent: 0, rotate: 0, duration: 1.25, ease: 'expo.out', stagger: { each: 0.035, from: i % 2 ? 'end' : 'start' } }, 0.35 + i * 0.14))
      drop.to('.hero-foot > *', { autoAlpha: 1, duration: 0.9, stagger: 0.12 }, 1.35)
    },
    { dependencies: [isOpen], scope: ref },
  )

  useGSAP(
    () => {
      if (isCalm) return
      // on scroll the three lines leave the way a switchback runs: right, left, right
      const leave = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 35%', scrub: true } })
      leave
        .to('.hero-line-0', { xPercent: 70, ease: 'power1.in' }, 0)
        .to('.hero-line-1', { xPercent: -95, ease: 'power1.in' }, 0)
        .to('.hero-line-2', { xPercent: 110, ease: 'power1.in' }, 0)
                .to('.hero-foot', { autoAlpha: 0, duration: 0.18 }, 0)
      if (!has3D) leave.to('.hero-still img', { yPercent: -60, rotate: 14, ease: 'none' }, 0)
    },
    { scope: ref },
  )

  return (
    <Pinned
      ref={ref} id="top" className="hero" length={1.7} label="Introduction"
      marks={
        <>
          <ToneMark at="0%" color="#4a0d1a" ink="#f1e2c6" />
          <PoseMark at="0%" cup={{ x: 0.1, y: -0.05, s: 0.7, rx: 0.42, ry: -0.5, rz: 0 }} bag={{ x: 0.9, y: 2.6, s: 0.8, ry: -Math.PI * 2 - 2.4, rz: 0.5, rx: 0 }} beans={1} narrow={{ cup: { x: 0, y: -0.1, s: 0.38 }, bag: { s: 0.5 } }} />
          <PoseMark at="55%" cup={{ x: -0.3, y: 0.16, s: 0.83, rx: 0.75, ry: 0.5, rz: 0.32 }} beans={1} narrow={{ cup: { x: 0, y: 0.1, s: 0.43 } }} />
        </>
      }
      under={
        <>
          <Headline />
          {!has3D && <div className="hero-still"><img src="/img/signature.webp" alt="A burgundy cup of espresso on its saucer" /></div>}
        </>
      }
      over={
        <>
          <Headline isOutline />
          <div className="hero-foot">
            <p>Lacet is French for a hairpin bend. We buy coffee from the farms past the last one, and roast it slowly.</p>
            <Magnetic>
              <button className="button" type="button" onClick={() => scrollToId('collection')}><span>Shop the collection</span></button>
            </Magnetic>
            <button className="scroll-cue" type="button" onClick={() => scrollToId('origin')} aria-label="Scroll to continue">
              <svg viewBox="0 0 26 92" aria-hidden><path d="M4 3 22 20 4 37 22 54 4 71 22 88" pathLength={1} /></svg>
            </button>
          </div>
        </>
      }
    />
  )
}
