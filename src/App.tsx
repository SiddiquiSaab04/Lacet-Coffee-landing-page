import { lazy, Suspense, useEffect, useState } from 'react'
import { Backdrop } from './components/Backdrop'
import { CartDrawer } from './components/CartDrawer'
import { Cursor } from './components/Cursor'
import { Curtain } from './components/Curtain'
import { Nav } from './components/Nav'
import { RippleFilter } from './components/RippleFilter'
import { has3D, isCalm } from './lib/capability'
import { live, measureJourney } from './lib/journey'
import { ScrollTrigger } from './lib/scroll'
import { Collection } from './scenes/Collection'
import { Finale } from './scenes/Finale'
import { Hero } from './scenes/Hero'
import { Origin } from './scenes/Origin'
import { Statement } from './scenes/Statement'
import { Story } from './scenes/Story'
import { Temperature } from './scenes/Temperature'

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const stageReady = async () => {
  while (has3D && !live.ready) await wait(60)
}

/** Fonts are needed before the labels are drawn, so the 3D stage waits for them too. */
const fontsReady = Promise.race([
  Promise.all([document.fonts.load('80px Gloock'), document.fonts.load('600 20px "Hanken Grotesk Variable"')]),
  wait(3000),
])
const Stage = lazy(async () => {
  await fontsReady
  return import('./three/Stage')
})

export const App = () => {
  const [isOpen, setOpen] = useState(isCalm)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    // never hold a visitor behind the curtain for a slow model
    void Promise.race([Promise.all([fontsReady, stageReady(), wait(900)]), wait(9000)]).then(() => setOpen(true))
    ScrollTrigger.addEventListener('refresh', measureJourney)
    void fontsReady.then(() => ScrollTrigger.refresh())
    measureJourney()
    return () => ScrollTrigger.removeEventListener('refresh', measureJourney)
  }, [])

  return (
    <>
      <Backdrop />
      <Nav />
      <main>
        {has3D && <Suspense fallback={null}><Stage /></Suspense>}
        <Hero isOpen={isOpen} />
        <Origin />
        <Collection />
        <Statement />
        <Temperature />
        <Story />
        <Finale />
      </main>
      <CartDrawer />
      <Cursor />
      <RippleFilter />
      <Curtain isOpen={isOpen} />
    </>
  )
}
