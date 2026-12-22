import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { formatPrice, fullName, type Product } from '../data/products'
import { flyToCart } from '../lib/flyToCart'
import { useCart } from '../store/cart'
import { Magnetic } from './Magnetic'

export const BuyPanel = ({ product }: { product: Product }) => {
  const [option, setOption] = useState(product.options[0])
  const [added, setAdded] = useState(0)
  const timer = useRef(0)
  const add = useCart((state) => state.add)

  const handleAdd = (button: HTMLElement) => {
    add(product.id, option)
    flyToCart(product.image, button)
    setAdded((count) => count + 1)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAdded(0), 1800)
  }

  return (
    <div className="buy">
      <p className="buy-note">{product.note}</p>
      <fieldset className="switch">
        <legend className="sr-only">Format for {fullName(product)}</legend>
        {product.options.map((name) => (
          <label key={name}>
            <input type="radio" name={product.id} checked={option === name} onChange={() => setOption(name)} />
            <span>{name}</span>
            {option === name && <motion.i layoutId={`switch-${product.id}`} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          </label>
        ))}
      </fieldset>
      <Magnetic strength={0.22}>
        <button className="button button-buy" type="button" onClick={(event) => handleAdd(event.currentTarget)} aria-label={`Add ${fullName(product)}, ${option}, ${formatPrice(product.price)} to cart`}>
          <span className="button-swap">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={added ? 'added' : 'add'} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '-110%' }} transition={{ duration: 0.38, ease: [0.2, 0.9, 0.2, 1] }}>
                {added ? 'Added to cart' : 'Add to cart'}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="button-price">{formatPrice(product.price)}</span>
        </button>
      </Magnetic>
      <span className="buy-weight">{product.weight} bag</span>
    </div>
  )
}
