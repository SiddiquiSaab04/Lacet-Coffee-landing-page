import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { formatPrice, fullName, products } from '../data/products'
import { createCheckout } from '../lib/services'
import { lenis, scrollToId } from '../lib/scroll'
import { subtotal, useCart } from '../store/cart'

export const CartDrawer = () => {
  const { lines, isOpen, setOpen, setQuantity } = useCart()
  const [isOffline, setOffline] = useState(false)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const opener = document.activeElement as HTMLElement | null
    const page = document.querySelectorAll<HTMLElement>('main, .nav')
    page.forEach((element) => (element.inert = true))
    lenis?.stop()
    setOffline(false)
    panel.current?.focus()
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    addEventListener('keydown', close)
    return () => {
      page.forEach((element) => (element.inert = false))
      lenis?.start()
      removeEventListener('keydown', close)
      opener?.focus({ preventScroll: true })
    }
  }, [isOpen, setOpen])

  const checkout = async () => {
    const url = await createCheckout()
    if (url) location.assign(url)
    else setOffline(true)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="cart" initial="closed" animate="open" exit="closed">
          <motion.div className="cart-veil" onClick={() => setOpen(false)} variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} />
          <motion.div
            className="cart-panel" role="dialog" aria-modal="true" aria-label="Your cart" tabIndex={-1} ref={panel} data-lenis-prevent
            variants={{ closed: { clipPath: 'polygon(100% 0, 100% 0, 100% 25%, 100% 50%, 100% 75%, 100% 100%, 100% 100%)' }, open: { clipPath: 'polygon(0% 0, 100% 0, 100% 25%, 100% 50%, 100% 75%, 100% 100%, 0% 100%)' } }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.18, 1] }}
          >
            <div className="cart-head"><h2>Your cart</h2><button type="button" onClick={() => setOpen(false)}>Close</button></div>
            {lines.length === 0 ? (
              <div className="cart-empty">
                <p>Nothing here yet.</p>
                <button className="button" type="button" onClick={() => { setOpen(false); setTimeout(() => scrollToId('collection'), 50) }}><span>Choose a flavour</span></button>
              </div>
            ) : (
              <>
                <ul>
                  <AnimatePresence initial={false}>
                    {lines.map((line) => {
                      const product = products.find(({ id }) => id === line.productId)
                      if (!product) return null
                      const name = fullName(product)
                      return (
                        <motion.li key={line.key} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}>
                          <span className="cart-thumb" style={{ background: product.bg }}><img src={product.image} alt="" /></span>
                          <div><h3>{name}</h3><p>{line.option}, {product.weight}</p>
                            <div className="stepper">
                              <button type="button" aria-label={`Remove one ${name}`} onClick={() => setQuantity(line.key, line.quantity - 1)}>−</button>
                              <span aria-live="polite">{line.quantity}</span>
                              <button type="button" aria-label={`Add one ${name}`} onClick={() => setQuantity(line.key, line.quantity + 1)}>+</button>
                            </div>
                          </div>
                          <strong>{formatPrice(product.price * line.quantity)}</strong>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
                <div className="cart-foot">
                  <p><span>Subtotal</span><strong>{formatPrice(subtotal(lines))}</strong></p>
                  <button className="button button-wide" type="button" onClick={checkout}><span>Check out</span></button>
                  <p className="cart-note" role="status">{isOffline ? 'Checkout is not open yet. Your cart is saved on this device.' : 'Shipping is worked out at checkout.'}</p>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
