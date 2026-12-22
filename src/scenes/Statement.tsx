import { useGSAP } from '@gsap/react'
import { useEffect, useRef, useState } from 'react'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { Chars } from '../components/Text'
import { zigzagPath } from '../components/Zigzag'
import { isCalm } from '../lib/capability'
import { gsap } from '../lib/scroll'

const PAPER = '#b3be7e'
const WINE = '#4a0d1a'
const TURN = Math.PI * 2

const useViewport = () => {
  const [size, setSize] = useState({ w: innerWidth, h: innerHeight })
  useEffect(() => {
    const update = () => setSize((old) => (old.w === innerWidth && Math.abs(old.h - innerHeight) < 120 ? old : { w: innerWidth, h: innerHeight }))
    addEventListener('resize', update)
    return () => removeEventListener('resize', update)
  }, [])
  return size
}

/**
 * The road runs through the type. Every line of text is filled with the paper colour and outlined in
 * wine: on bare paper it reads as an outline, and wherever the zigzag passes behind it, it turns solid.
 */
const MovingStatement = () => {
  const ref = useRef<HTMLElement>(null)
  const { w, h } = useViewport()
  const lane = Math.min(w, h) * 0.034
  const bends = w > 820 ? 5 : 3

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top 45%', end: 'bottom bottom', scrub: true } })
      const chars = (selector: string) => `${selector} .char`
      gsap.set('.lane', { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set('.flood', { strokeDasharray: 1, strokeDashoffset: 1 })
      // 1. two rows pull against each other while the road crosses between them
      tl.fromTo('.say-a1', { x: w * 0.7 }, { x: -w * 0.42, duration: 3 }, 0)
        .fromTo('.say-a2', { x: -w * 0.75 }, { x: w * 0.08, duration: 3 }, 0)
        .to('.lanes-a .lane', { strokeDashoffset: 0, duration: 1.7, stagger: 0.07, ease: 'power1.inOut' }, 0.35)
        .to('.lanes-a .lane', { strokeDashoffset: -1, duration: 1.3, stagger: 0.05, ease: 'power1.in' }, 2.15)
        .to('.say-a', { yPercent: -120, duration: 0.7, ease: 'power2.in' }, 2.75)
      // 2. letters drop and rise into columns while a second road falls through them
      tl.set('.say-b', { visibility: 'visible' }, 3)
        .fromTo(chars('.say-b'), { yPercent: (i) => (i % 2 ? 330 : -330) }, { yPercent: 0, duration: 1.05, stagger: { each: 0.024, from: 'random' }, ease: 'power3.out' }, 3)
        .to('.lanes-b .lane', { strokeDashoffset: 0, duration: 1.5, stagger: 0.07, ease: 'power1.inOut' }, 3.5)
        .to(chars('.say-b'), { yPercent: (i) => (i % 3 ? 300 : -300), duration: 0.6, stagger: 0.008, ease: 'power2.in' }, 4.95)
        .to('.lanes-b .lane', { strokeDashoffset: -1, duration: 0.8, stagger: 0.03, ease: 'power1.in' }, 4.95)
        .set('.say-b', { visibility: 'hidden' }, 6.3)
      // 3. the road widens until it is the whole page, and the last line is left solid on it
      tl.set('.say-c', { visibility: 'visible' }, 5.8)
        .fromTo('.say-c', { scale: 2.6, xPercent: 26 }, { scale: 1, xPercent: 0, duration: 1.7, ease: 'power2.out' }, 5.8)
        .fromTo(chars('.say-c'), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: { each: 0.02, from: 'edges' } }, 5.8)
        .to('.flood', { strokeDashoffset: 0, duration: 1.5, ease: 'power1.inOut' }, 6.2)
        .to('.flood', { attr: { 'stroke-width': h * 1.5 }, duration: 1.1, ease: 'power2.in' }, 7.3)
        .to('.say-c', { scale: 0.94, duration: 0.9 }, 8.3)
    },
    { scope: ref, dependencies: [w, h], revertOnUpdate: true },
  )

  const lanes = (name: string, direction: 'down' | 'across', width: number, height: number, x: number, y: number) => (
    <g className={name} transform={`translate(${x} ${y})`}>
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <path key={i} className="lane" d={zigzagPath(width, height, direction === 'across' ? bends : 3, direction)} pathLength={1} strokeWidth={lane * (Math.abs(i) % 2 ? 0.55 : 1.25)} stroke={i === 2 || i === -2 ? '#7f2437' : WINE} transform={`translate(0 ${i * lane * (direction === 'across' ? 1.75 : 1.3)})`} />
      ))}
    </g>
  )

  return (
    <Pinned
      ref={ref} className="statement" length={6.2} label="Brand statement"
      marks={
        <>
          <ToneMark at="2%" color={PAPER} ink={WINE} kind="fold" span={0.8} glow={0} />
          <PoseMark at="4%" bag={{ x: 0.4, y: 2.2, s: 0.6, ry: 9 * TURN }} beans={0} />
          <PoseMark at="97%" beans={0} />
          {/* the flood has covered the page by here, so the paper can change underneath it */}
          <ToneMark at="82%" color={WINE} ink={PAPER} span={0.02} glow={0} />
        </>
      }
      over={
        <>
          <svg className="roads" viewBox={`0 0 ${w} ${h}`} aria-hidden>
            {lanes('lanes-a', 'across', w * 1.1, h * 0.52, -w * 0.05, h * 0.24)}
            {lanes('lanes-b', 'down', w * 0.72, h * 1.3, w * 0.14, -h * 0.15)}
            <path className="flood" d={zigzagPath(w * 0.9, h * 0.8, 3)} transform={`translate(${w * 0.05} ${h * 0.1})`} pathLength={1} stroke={WINE} strokeWidth={h * 0.12} />
          </svg>
          <h2 className="sr-only">Not just coffee. An experience. Brewed to be remembered. Every sip tells a story.</h2>
          <div aria-hidden>
            <div className="say say-a">
              <p className="say-a1">Not just coffee. Not just coffee.</p>
              <p className="say-a2">An experience. An experience.</p>
            </div>
            <div className="say say-b"><p><Chars>Brewed</Chars></p><p><Chars>to be</Chars></p><p><Chars>remembered</Chars></p></div>
            <div className="say say-c"><p><Chars>Every sip</Chars></p><p><Chars>tells a story</Chars></p></div>
          </div>
        </>
      }
    />
  )
}

const StillStatement = () => (
  <section className="still-statement" aria-label="Brand statement">
    <svg viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={zigzagPath(1000, 400, 4, 'across')} transform={`translate(0 ${40 + i * 34})`} stroke={WINE} strokeWidth={18} fill="none" />)}
    </svg>
    <h2>Not just coffee. An experience.</h2><p>Brewed to be remembered.</p><p>Every sip tells a story.</p>
  </section>
)

export const Statement = isCalm ? StillStatement : MovingStatement
