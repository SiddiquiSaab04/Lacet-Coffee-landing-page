import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { isCalm } from '../lib/capability'
import { fullName, products } from '../data/products'
import { ripple } from '../lib/ripple'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { scrollToFlavour } from './Collection'

type Stop = { degrees: number; title: string; text: string; image: string; alt: string; shape: string; flavour: number }

const stops: Stop[] = [
  { degrees: 93, title: 'Espresso, pulled', text: 'Twenty-seven seconds under nine bars.', image: '/img/pull.webp', alt: 'Espresso running from a portafilter', flavour: 5, shape: 'photo tall' },
  { degrees: 88, title: 'Crema', text: 'It should hold a spoon of sugar for a breath before it sinks.', image: '/img/m_crema.webp', alt: 'Swirled crema in a burgundy cup, seen from above', flavour: 5, shape: 'cutout wide' },
  { degrees: 74, title: 'Hazelnut mocha', text: 'Chocolate laid over the cream in a zigzag, so every sip crosses it.', image: '/img/mocha.webp', alt: 'Hazelnut mocha with whipped cream', flavour: 3, shape: 'cutout high' },
  { degrees: 62, title: 'Latte, poured', text: 'Milk stops at sixty-two. Past that it forgets it was sweet.', image: '/img/latte.webp', alt: 'A latte being finished by hand', flavour: 4, shape: 'photo wide' },
  { degrees: 8, title: 'Milk, falling', text: 'Poured last and left alone. The swirl does the stirring.', image: '/img/milk.webp', alt: 'Milk pouring into iced coffee', flavour: 2, shape: 'photo tall low' },
  { degrees: 4, title: 'Cold brew', text: 'Eighteen hours in the dark, then straight over ice.', image: '/img/m_coldbrew.webp', alt: 'Condensation on a glass of caramel cold brew', flavour: 2, shape: 'cutout giant' },
  { degrees: 3, title: 'Matcha fusion', text: 'Three layers that take ten minutes to meet.', image: '/img/matcha.webp', alt: 'Iced matcha layered with milk and espresso', flavour: 7, shape: 'cutout high' },
  { degrees: -2, title: 'Frappe', text: 'Cold enough to need the straw, slow enough to be worth it.', image: '/img/m_frappe.webp', alt: 'Salted caramel frappe with whipped cream', flavour: 6, shape: 'cutout wide bleed' },
]

/** Hot to cold as one horizontal walk, with a thermometer reading that follows what is on screen. */
export const Temperature = () => {
  const ref = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const dial = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const strip = track.current
      if (isCalm || !strip) return
      const cards = gsap.utils.toArray<HTMLElement>('.stop', strip)
      const distance = () => strip.scrollWidth - innerWidth
      const walk = gsap.to(strip, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
      cards.forEach((card, i) => {
        const image = card.querySelector('img')
        const isPhoto = card.classList.contains('photo')
        const across = { trigger: card, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true }
        if (isPhoto) {
          gsap.fromTo(image, { xPercent: -9, scale: 1.22 }, { xPercent: 9, scale: 1.22, ease: 'none', scrollTrigger: across })
          gsap.fromTo(card.querySelector('.stop-frame'), { clipPath: i % 2 ? 'inset(100% 0 0 0)' : 'polygon(0 0,0 0,30% 50%,0 100%,0 100%)' }, { clipPath: i % 2 ? 'inset(0% 0 0 0)' : 'polygon(0 0,100% 0,100% 50%,100% 100%,0 100%)', ease: 'power2.out', scrollTrigger: { ...across, end: 'left 45%' } })
        } else {
          gsap.fromTo(image, { rotate: i % 2 ? 9 : -9, xPercent: 16 }, { rotate: i % 2 ? -5 : 5, xPercent: -16, ease: 'none', scrollTrigger: across })
        }
        gsap.fromTo(card.querySelector('figcaption'), { x: 120, opacity: 0 }, { x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { ...across, end: 'left 40%' } })
      })
      // lean into the direction of travel
      const lean = gsap.quickTo(strip, 'skewX', { duration: 0.5, ease: 'power3' })
      const straighten = gsap.delayedCall(0.12, () => lean(0)).pause()
      const centres = () => cards.map((card) => card.offsetLeft + card.offsetWidth / 2)
      let middle = centres()
      ScrollTrigger.create({
        trigger: ref.current, start: 'top top', end: 'bottom bottom',
        onRefresh: () => (middle = centres()),
        onUpdate: (self) => {
          lean(gsap.utils.clamp(-4, 4, self.getVelocity() / -700))
          straighten.restart(true)
          const x = self.progress * distance() + innerWidth / 2
          let value = stops[0].degrees
          for (let i = 0; i < middle.length - 1; i++)
            if (x >= middle[i]) value = gsap.utils.mapRange(middle[i], middle[i + 1], stops[i].degrees, stops[i + 1].degrees, Math.min(x, middle[i + 1]))
          if (dial.current) dial.current.textContent = `${Math.round(value)}°`.replace('-', '−')
        },
      })
    },
    { scope: ref },
  )

  const strip = (
    <div className="strip" ref={track}>
      <header className="strip-title">
        <h2>From ninety-three<br /><span className="outline">to minus two</span></h2>
        <p>Every drink we make has one temperature it is meant to be. Walk down through them.</p>
      </header>
      {stops.map((stop) => (
        <figure className={`stop ${stop.shape}`} key={stop.title}>
          <div className="stop-frame">
            <button type="button" data-cursor="See it" aria-label={`${stop.alt}. See ${fullName(products[stop.flavour])}`} onClick={() => scrollToFlavour(stop.flavour)} onPointerEnter={(event) => stop.shape.startsWith('photo') && ripple(event.currentTarget)}>
              <img src={stop.image} alt="" loading="lazy" />
            </button>
          </div>
          <figcaption>
            <strong>{stop.title}{isCalm && `, ${stop.degrees}°`}</strong>
            <span>{stop.text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  )

  if (isCalm) return <section id="drinks" className="still-strip" aria-label="Hot and cold drinks" tabIndex={0}>{strip}</section>

  return (
    <Pinned
      ref={ref} id="drinks" className="temperature" length={6.4} label="Hot and cold drinks"
      marks={
        <>
          <ToneMark at="0%" color={'#6d2a1b'} ink="#f3dfbd" kind="liquid" span={0.7} />
          <ToneMark at="38%" color="#c58a50" ink="#2a120b" kind="bloom" span={0.8} />
          <ToneMark at="58%" color="#cbd2a0" ink="#2a120b" kind="fold" span={0.9} />
          <PoseMark at="0%" beans={0.9} />
          <PoseMark at="50%" beans={0.6} />
          <PoseMark at="70%" beans={0} bag={{ y: 2.4 }} />
        </>
      }
      under={<span className="dial" ref={dial} aria-hidden>93°</span>}
      over={strip}
    />
  )
}
