import { useGSAP } from '@gsap/react'
import { useRef, useState } from 'react'
import { BuyPanel } from '../components/BuyPanel'
import { PoseMark, ToneMark } from '../components/Markers'
import { Pinned } from '../components/Pinned'
import { Chars } from '../components/Text'
import { fullName, products, type Product } from '../data/products'
import { isCalm } from '../lib/capability'
import type { ToneKind } from '../lib/journey'
import { gsap, scrollToY, ScrollTrigger } from '../lib/scroll'
import { entrances, exits, nameEntrances } from './entrances'

const STEP = 1.15
const LEAD = 0.45
const LENGTH = products.length * STEP + LEAD + 1
const TURN = Math.PI * 2
const toneKinds: ToneKind[] = ['liquid', 'bloom', 'fold']
/** scroll position (in viewport heights from the section top) where flavour i is fully on stage */
const restAt = (i: number) => LEAD + i * STEP + STEP * 0.32

/** Scrolls to one flavour, wherever the collection currently sits in the page. */
export const scrollToFlavour = (index: number) => {
  const section = document.getElementById('collection')
  if (!section) return
  if (isCalm) section.children[index]?.scrollIntoView()
  else scrollToY(section.getBoundingClientRect().top + scrollY + restAt(index) * innerHeight, 1.6)
}
const percent = (heights: number) => `${(heights / LENGTH) * 100}%`

const Drink = ({ product, index }: { product: Product; index: number }) =>
  index === 6 ? (
    <div className="drink-slices" role="img" aria-label={fullName(product)}>
      {[0, 1, 2, 3, 4].map((i) => (
        <img className="slice" key={i} src={product.image} alt="" style={{ clipPath: `inset(0 ${80 - i * 20}% 0 ${i * 20}%)` }} />
      ))}
    </div>
  ) : (
    <img src={product.image} alt={fullName(product)} loading={index > 1 ? 'lazy' : 'eager'} />
  )

const FlavourRoad = ({ active, onPick }: { active: number; onPick: (index: number) => void }) => (
  <nav className="road" aria-label="Flavours">
    <svg viewBox={`0 0 ${(products.length - 1) * 40} 24`} preserveAspectRatio="none" aria-hidden>
      <polyline points={products.map((_, i) => `${i * 40},${i % 2 ? 21 : 3}`).join(' ')} />
    </svg>
    {products.map((product, i) => (
      <button key={product.id} type="button" aria-current={i === active || undefined} aria-label={fullName(product)} onClick={() => onPick(i)} style={{ left: `${(i / (products.length - 1)) * 100}%`, top: i % 2 ? '88%' : '12%' }}>
        <span>{fullName(product)}</span>
      </button>
    ))}
  </nav>
)

const MovingCollection = () => {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const unit = 1 // one timeline second = one viewport height of scroll
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: true } })
      const each = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, ref.current)
      const drinks = each('.drink')
      const names = each('.flavour-name')
      const panels = each('.flavour-panel')
      products.forEach((_, i) => {
        const start = LEAD + i * STEP * unit - 0.22
        const end = LEAD + (i + 1) * STEP * unit - 0.36
        gsap.set([drinks[i], names[i], panels[i]], { visibility: 'hidden' })
        tl.set([drinks[i], names[i]], { visibility: 'visible' }, start)
          .set([drinks[i], names[i], panels[i]], { visibility: 'hidden' }, end + 0.3)
        entrances[i % entrances.length](tl, drinks[i].firstElementChild ?? drinks[i], start, 0.5)
        nameEntrances[i % nameEntrances.length](tl, names[i], start + 0.04, 0.42)
        tl.set(panels[i], { visibility: 'visible' }, start + 0.3)
          .fromTo(panels[i].querySelectorAll('.buy > *'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.16, stagger: 0.03, ease: 'power2.out' }, start + 0.3)
          .to(names[i], { yPercent: i % 2 ? -12 : 0, xPercent: i % 2 ? 0 : -3, duration: end - start - 0.4, ease: 'none' }, start + 0.46)
          .to(panels[i], { opacity: 0, duration: 0.12 }, end)
          .to(names[i], { opacity: 0, letterSpacing: i % 3 ? undefined : '0.12em', duration: 0.2, ease: 'power1.in' }, end)
        exits[i % exits.length](tl, drinks[i], end, 0.28)
      })
      tl.fromTo('.road', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.2).to('.road', { opacity: 0, duration: 0.2 }, LENGTH - 1.25)
      // pad so timeline time equals scroll distance
      tl.to({}, { duration: 0.001 }, LENGTH - 1)
      ScrollTrigger.create({
        trigger: ref.current, start: 'top top', end: 'bottom bottom',
        onUpdate: ({ progress }) => {
          const heights = progress * (LENGTH - 1)
          setActive(Math.min(products.length - 1, Math.max(0, Math.floor((heights - LEAD + 0.25) / STEP))))
        },
      })
    },
    { scope: ref },
  )

  return (
    <Pinned
      ref={ref} id="collection" className="collection" length={LENGTH} label="The collection"
      marks={products.map(({ bg, ink, id }, i) => {
        const side = i % 2 ? -1 : 1
        const placed = { x: side * 0.63, y: -0.16, s: 0.56, rx: 0.04, rz: side * -0.06 }
        const narrow = { bag: { x: side * 0.62, y: -0.02, s: 0.24 } }
        return (
          <span key={id}>
            <ToneMark at={percent(LEAD + i * STEP + 0.12)} color={bg} ink={ink} kind={toneKinds[i % 3]} span={0.52} />
            <PoseMark at={percent(LEAD + i * STEP + 0.24)} bag={{ ...placed, ry: i * TURN - side * 0.42 }} beans={i % 3 ? 0 : 0.3} narrow={narrow} />
            <PoseMark at={percent(LEAD + (i + 1) * STEP - 0.36)} bag={{ ...placed, y: -0.1, ry: i * TURN - side * 0.22 }} narrow={narrow} />
          </span>
        )
      })}
      under={products.map((product, i) => (
        <h2 className={`flavour-name ${i % 2 ? 'is-flipped' : ''}`} key={product.id} style={{ color: product.ink, ['--stroke' as string]: product.ink }}>
          <span><Chars>{product.name[0]}</Chars></span>
          <span className="outline"><Chars>{product.name[1]}</Chars></span>
        </h2>
      ))}
      over={
        <>
          {products.map((product, i) => (
            <div className="flavour" key={product.id} style={{ color: product.ink, ['--stroke' as string]: product.ink, ['--paper' as string]: product.bg, ['--local' as string]: product.ink }}>
              <div className={`drink ${i === 3 || i === 4 || i === 5 ? 'is-cup' : ''}`} data-drink={product.id}><div className="drink-body"><Drink product={product} index={i} /></div></div>
              <div className={`flavour-panel ${i % 2 ? 'is-right' : ''}`} inert={i !== active}><BuyPanel product={product} /></div>
            </div>
          ))}
          <FlavourRoad active={active} onPick={scrollToFlavour} />
        </>
      }
    />
  )
}

/** Still version for reduced motion: every flavour in its own colour, nothing pinned. */
const StillCollection = () => (
  <section id="collection" className="still-collection" aria-label="The collection">
    {products.map((product, i) => (
      <article key={product.id} className={i % 2 ? 'is-flipped' : ''} style={{ background: product.bg, color: product.ink, ['--stroke' as string]: product.ink, ['--paper' as string]: product.bg, ['--local' as string]: product.ink }}>
        <h2 className="flavour-name"><span>{product.name[0]}</span> <span className="outline">{product.name[1]}</span></h2>
        <img src={product.image} alt={fullName(product)} loading="lazy" />
        <BuyPanel product={product} />
      </article>
    ))}
  </section>
)

export const Collection = isCalm ? StillCollection : MovingCollection
