import { motion, useMotionValue, useSpring } from 'framer-motion'
import type { PointerEvent, ReactNode } from 'react'
import { isCalm, isTouch } from '../lib/capability'

/** Pulls its child toward the pointer. */
export const Magnetic = ({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) => {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.5 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.5 })
  const pull = (event: PointerEvent<HTMLDivElement>) => {
    if (isCalm || isTouch) return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left - box.width / 2) * strength)
    y.set((event.clientY - box.top - box.height / 2) * strength)
  }
  const release = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div className={className} style={{ x, y, display: 'inline-block' }} onPointerMove={pull} onPointerLeave={release}>
      {children}
    </motion.div>
  )
}
