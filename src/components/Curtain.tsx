import { AnimatePresence, motion } from 'framer-motion'

/** Covers the page while type and models load, then parts along the zigzag. */
export const Curtain = ({ isOpen }: { isOpen: boolean }) => (
  <AnimatePresence>
    {!isOpen && (
      <motion.div className="curtain" exit={{ transition: { duration: 0.9 } }} role="status" aria-label="Loading">
        <motion.div className="curtain-half is-left" exit={{ x: '-101%' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.2, 1] }} />
        <motion.div className="curtain-half is-right" exit={{ x: '101%' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.2, 1] }} />
        <motion.svg viewBox="0 0 40 40" exit={{ opacity: 0, transition: { duration: 0.2 } }} aria-hidden><path d="M6 5 34 14 6 26 34 36" pathLength={1} /></motion.svg>
      </motion.div>
    )}
  </AnimatePresence>
)
