import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { ToneMark } from '../components/Markers'
import { Words } from '../components/Text'
import { zigzagPath } from '../components/Zigzag'
import { isCalm } from '../lib/capability'
import { gsap } from '../lib/scroll'

const chapters = [
  { altitude: 1900, title: 'Picked red', text: 'One tree gives about a pound of coffee a year. Pickers pass each row up to six times, because cherries on the same branch never agree on when to be ripe.', image: '/img/cherries.webp', alt: 'Ripe coffee cherries in a cloth sack' },
  { altitude: 1640, title: 'Dried in the open', text: 'Three weeks on the patio, turned every hour of daylight. The fruit ferments a little. That is where the cherry note comes from, and we would not dream of hurrying it.', image: '/img/beds.webp', alt: 'Coffee cherries drying on raised beds' },
  { altitude: 420, title: 'Roasted by ear', text: 'Beans crack twice in the drum. We listen for the first and stop before the second. Small batches, fourteen minutes, somebody always standing there.', image: '/img/roast.webp', alt: 'Roasted beans turning in a cooling tray' },
  { altitude: 0, title: 'Poured for someone', text: 'Down here it finally becomes a drink. Everything the road did to it is in the cup, if you take your time.', image: '/img/pourover.webp', alt: 'Water poured from a copper kettle over ground coffee' },
]

/** A descent: the altitude falls as the road is drawn between the photographs. */
export const Story = () => {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (isCalm) return
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.dusk', start: 'top bottom', end: 'bottom bottom', scrub: true } })
        .fromTo('.dusk-photo', { clipPath: 'polygon(38% 24%, 62% 30%, 60% 74%, 40% 68%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1, ease: 'power2.inOut' }, 0.15)
        .fromTo('.dusk-photo img', { scale: 1.45 }, { scale: 1.04, duration: 1.4 }, 0.15)
        .fromTo('.dusk h2 span:nth-child(1)', { xPercent: -34 }, { xPercent: 0, duration: 1 }, 0.2)
        .fromTo('.dusk h2 span:nth-child(2)', { xPercent: 34 }, { xPercent: 0, duration: 1 }, 0.2)
      gsap.fromTo('.descent-road', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.descent', start: 'top 70%', end: 'bottom 70%', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.chapter').forEach((chapter, i) => {
        const from = i % 2 ? 'polygon(100% 0,100% 0,100% 100%,100% 100%)' : 'polygon(0 0,0 0,0 100%,0 100%)'
        gsap.fromTo(chapter.querySelector('.chapter-photo'), { clipPath: from }, { clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: chapter, start: 'top 72%' } })
        gsap.fromTo(chapter.querySelector('img'), { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.fromTo(chapter.querySelector('.chapter-text'), { y: 110 }, { y: -70, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true } })
        const label = chapter.querySelector('.altitude')
        const count = { metres: chapters[i - 1]?.altitude ?? 2400 }
        gsap.to(count, { metres: chapters[i].altitude, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: chapter, start: 'top 62%' }, onUpdate: () => void (label && (label.textContent = `${Math.round(count.metres).toLocaleString('en')} m`)) })
      })
    },
    { scope: ref },
  )
  return (
    <section id="story" ref={ref} className="story" aria-label="Our story">
      <ToneMark at="0%" color="#21100b" ink="#f1e2c6" kind="liquid" span={0.95} />
      <div className="dusk">
        <div className="dusk-inner">
          <div className="dusk-photo"><img src="/img/dusk.webp" alt="Coffee cherries spread to dry at sunset" loading="lazy" /></div>
          <h2><span>Nobody ever hurried</span> <span className="outline">a good cherry</span></h2>
        </div>
      </div>
      <div className="descent">
        <svg className="descent-road" viewBox="0 0 1000 4000" preserveAspectRatio="none" aria-hidden>
          {[0, 1, 2].map((i) => <path key={i} d={zigzagPath(1000, 3900, 8, 'down', 0.04)} transform={`translate(0 ${i * 46})`} />)}
        </svg>
        {chapters.map((chapter, i) => (
          <article className={`chapter ${i % 2 ? 'is-flipped' : ''}`} key={chapter.title}>
            <div className="chapter-photo"><img src={chapter.image} alt={chapter.alt} loading="lazy" /></div>
            <div className="chapter-text">
              <span className="altitude">{chapter.altitude.toLocaleString('en')} m</span>
              <h3><Words>{chapter.title}</Words></h3>
              <p>{chapter.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
