import type { ReactNode, Ref } from 'react'

type PinnedProps = {
  id?: string
  className?: string
  /** scroll distance in viewport heights, including the visible one */
  length: number
  /** drawn behind the 3D stage */
  under?: ReactNode
  /** drawn in front of the 3D stage */
  over?: ReactNode
  /** tone and pose markers */
  marks?: ReactNode
  label: string
  ref?: Ref<HTMLElement>
}

/** A tall scene whose content stays put while it scrolls. Two sticky sheets sandwich the 3D canvas. */
export const Pinned = ({ id, className = '', length, under, over, marks, label, ref }: PinnedProps) => (
  <section id={id} ref={ref} className={`scene ${className}`} style={{ height: `${length * 100}vh` }} aria-label={label}>
    {marks}
    <div className="sheet sheet-under">{under}</div>
    <div className="sheet sheet-over">{over}</div>
  </section>
)
