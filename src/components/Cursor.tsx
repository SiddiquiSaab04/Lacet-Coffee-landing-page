import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { isCalm, isTouch } from '../lib/capability'

/** A follower that opens into a label over anything carrying data-cursor. The native cursor stays. */
export const Cursor = () => {
  const [label, setLabel] = useState('')
  const [isSeen, setSeen] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const smoothX = useSpring(x, { stiffness: 420, damping: 34 })
  const smoothY = useSpring(y, { stiffness: 420, damping: 34 })
  useEffect(() => {
    if (isTouch || isCalm) return
    const move = (event: PointerEvent) => {
      setSeen(true)
      x.set(event.clientX)
      y.set(event.clientY)
      setLabel((event.target as Element | null)?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '')
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [x, y])
  if (!isSeen) return null
  return (
    <motion.div className="cursor" style={{ x: smoothX, y: smoothY }} aria-hidden>
      <motion.div className="cursor-body" animate={{ width: label ? 92 : 12, height: label ? 92 : 12 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}>
        <AnimatePresence>
          {label && (
            <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.16 }}>
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
