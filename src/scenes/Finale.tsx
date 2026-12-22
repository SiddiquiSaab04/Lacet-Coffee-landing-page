import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState, type FormEvent } from 'react'
import { Magnetic } from '../components/Magnetic'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { Chars } from '../components/Text'
import { zigzagPath } from '../components/Zigzag'
import { has3D, isCalm } from '../lib/capability'
import { subscribe } from '../lib/services'
import { gsap, scrollToY } from '../lib/scroll'

const TURN = Math.PI * 2
const socials = [['Instagram', 'https://www.instagram.com/'], ['TikTok', 'https://www.tiktok.com/'], ['Pinterest', 'https://www.pinterest.com/']]

const Newsletter = () => {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'invalid' | 'failed'>('idle')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState('invalid')
    setState('sending')
    setState((await subscribe(email)) ? 'done' : 'failed')
  }
  return (
    <form className="letter" onSubmit={submit} noValidate>
      <label htmlFor="email">One letter for each harvest, four a year.</label>
      <AnimatePresence mode="wait" initial={false}>
        {state === 'done' ? (
          <motion.p key="done" className="letter-done" role="status" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>You are on the list. The next letter goes out at harvest.</motion.p>
        ) : (
          <motion.div key="field" className="letter-field" exit={{ opacity: 0, x: 20 }}>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={state === 'invalid'} aria-describedby="email-help" onChange={() => state !== 'idle' && setState('idle')} />
            <button type="submit" disabled={state === 'sending'}>Subscribe</button>
          </motion.div>
        )}
      </AnimatePresence>
      <p id="email-help" className="letter-help" role="alert">
        {state === 'invalid' && 'Enter a full email address, like you@example.com.'}
        {state === 'failed' && 'That did not go through. Check your connection and subscribe again.'}
      </p>
    </form>
  )
}

const Wordmark = ({ isOutline = false }: { isOutline?: boolean }) => (
  <div className={`wordmark ${isOutline ? 'outline' : ''}`} aria-hidden><Chars>Lacet</Chars></div>
)

export const Finale = () => {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (isCalm) return
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top 60%', end: 'bottom bottom', scrub: true } })
      tl.fromTo('.finale-road', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3 }, 0)
      for (const layer of ['.sheet-under', '.sheet-over']) tl.fromTo(`${layer} .wordmark .char`, { yPercent: (i) => (i % 2 ? 120 : -120) }, { yPercent: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, 0.1)
      tl.fromTo('.finale-say .word', { yPercent: 110 }, { yPercent: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }, 1.1)
        .fromTo('.finale-foot > *', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.12 }, 1.5)
    },
    { scope: ref },
  )
  return (
    <Pinned
      ref={ref} className="finale" length={2} label="Closing"
      marks={
        <>
          <ToneMark at="6%" color="#560e1e" ink="#f1e2c6" kind="fold" span={0.95} />
          <PoseMark at="-14%" bag={{ x: 0.5, y: 2.3, s: 0.6, ry: 8 * TURN + 2, rz: 0.4 }} cup={{ x: -0.6, y: 2.4, s: 0.6, rz: -0.5, rx: 0.3, ry: 2 }} beans={0} />
          <PoseMark at="50%" bag={{ x: 0.17, y: 0.2, s: 0.66, ry: 9 * TURN - 0.28, rz: -0.07, rx: 0.03 }} cup={{ x: -0.16, y: -0.12, s: 0.4, rx: 0.36, ry: -0.6, rz: 0 }} beans={0.8} narrow={{ bag: { x: 0.26, y: 0.2, s: 0.4 }, cup: { x: -0.36, y: -0.02, s: 0.2 } }} />
        </>
      }
      under={
        <>
          <svg className="finale-road" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={zigzagPath(1100, 380, 4, 'across')} transform={`translate(-50 ${40 + i * 38})`} />)}
          </svg>
          <Wordmark />
          {!has3D && <img className="finale-still" src="/img/signature.webp" alt="" />}
        </>
      }
      over={
        <footer>
          <Wordmark isOutline />
          <p className="finale-say"><span className="word">The</span> <span className="word">long</span> <span className="word">way</span> <span className="word">is</span> <span className="word">the</span> <span className="word">whole</span> <span className="word">point.</span></p>
          <div className="finale-foot">
            <Newsletter />
            <ul className="socials">
              {socials.map(([name, href]) => <li key={name}><Magnetic><a href={href} target="_blank" rel="noreferrer">{name}</a></Magnetic></li>)}
            </ul>
            <button className="to-top" type="button" onClick={() => scrollToY(0, 3.2)}>Back up the mountain</button>
            <small>© {new Date().getFullYear()} Lacet Coffee</small>
          </div>
        </footer>
      }
    />
  )
}
