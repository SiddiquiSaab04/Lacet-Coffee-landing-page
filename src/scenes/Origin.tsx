import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { Words } from '../components/Text'
import { isCalm } from '../lib/capability'
import { gsap } from '../lib/scroll'

const TURN = Math.PI * 2

/** The cup leaves, the bag arrives, and the reason for the name is told in between. */
export const Origin = () => {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (isCalm) return
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top 60%', end: 'bottom 55%', scrub: true } })
      tl.fromTo('.origin-photo', { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0, 100% 0, 0 0)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 92%, 0 100%, 0 0)', duration: 0.42, ease: 'power2.inOut' }, 0.06)
        .fromTo('.origin-photo img', { scale: 1.5, yPercent: -10 }, { scale: 1.08, yPercent: 4, duration: 1 }, 0.06)
        .fromTo('.origin-text .word', { opacity: 0.13 }, { opacity: 1, duration: 0.05, stagger: 0.021 }, 0.2)
        .to('.origin-text', { y: -50, duration: 0.8 }, 0.2)
        .to('.origin-photo', { yPercent: -128, rotate: -5, duration: 0.2, ease: 'power2.in' }, 0.9)
        .to('.origin-text', { xPercent: 14, opacity: 0, duration: 0.14, ease: 'power2.in' }, 0.96)
    },
    { scope: ref },
  )
  return (
    <Pinned
      ref={ref} id="origin" className="origin" length={2.9} label="Where the name comes from"
      marks={
        <>
          <ToneMark at="4%" color="#ecdcbb" ink="#3b0a15" kind="fold" span={1.1} />
          <PoseMark at="6%" cup={{ x: -1.75, y: 0.75, s: 1, rx: 1, ry: 2.4, rz: 1.1 }} bag={{ x: 0.95, y: 1.9, s: 0.72, ry: -TURN - 1.4, rz: 0.4 }} beans={0.75} narrow={{ cup: { x: -2.4, s: 0.5 }, bag: { x: 0.5, s: 0.36 } }} />
          <PoseMark at="26%" bag={{ x: 0.8, y: -0.06, s: 0.66, ry: -TURN - 0.36, rz: -0.07, rx: 0.05 }} beans={0.35} narrow={{ bag: { x: 0.46, y: -0.62, s: 0.3 } }} />
          <PoseMark at="58%" bag={{ x: 0.8, y: 0, s: 0.68, ry: -TURN + 0.3, rz: 0.05 }} beans={0.2} narrow={{ bag: { x: 0.46, y: -0.6, s: 0.3 } }} />
        </>
      }
      under={
        <figure className="origin-photo"><img src="/img/cherries.webp" alt="A picker lifting ripe red coffee cherries out of a cloth sack" /></figure>
      }
      over={
        <p className="origin-text">
          <span><Words>The best cherries ripen where the road gives up on being straight. So we follow it, thirty-four bends up, and carry them back down by hand.</Words></span>
        </p>
      }
    />
  )
}
