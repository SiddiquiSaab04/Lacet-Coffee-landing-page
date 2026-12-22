import { AnimatePresence, motion } from 'framer-motion'
import { scrollToId, scrollToY } from '../lib/scroll'
import { countItems, useCart } from '../store/cart'
import { Magnetic } from './Magnetic'
import { Mark } from './Zigzag'

const links = [['collection', 'Collection'], ['drinks', 'Hot and cold'], ['story', 'Story']] as const

export const Nav = () => {
  const count = useCart(({ lines }) => countItems(lines))
  const setOpen = useCart((state) => state.setOpen)
  return (
    <header className="nav">
      <button className="nav-logo" type="button" onClick={() => scrollToY(0)} aria-label="Lacet, back to top"><Mark /><span>Lacet</span></button>
      <nav aria-label="Main">
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); scrollToId(id) }}><span data-text={label}>{label}</span></a>
        ))}
      </nav>
      <Magnetic>
        <button className="nav-cart" type="button" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`} data-cart-target>
          <span>Cart</span>
          <motion.span className="nav-count" key={count} initial={{ scale: count ? 1.7 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 12, delay: count ? 0.85 : 0 }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={count} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>{count}</motion.span>
            </AnimatePresence>
          </motion.span>
        </button>
      </Magnetic>
    </header>
  )
}
