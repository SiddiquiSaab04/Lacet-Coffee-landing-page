import { useLayoutEffect, useRef } from 'react'
import { registerPose, registerTone, type Pose, type Tone } from '../lib/journey'

const isNarrow = matchMedia('(max-width: 820px)')

type MarkerProps = { at: string }

export const ToneMark = ({ at, color, ink, kind = 'liquid', span = 0.9, glow = 1 }: MarkerProps & Pick<Tone, 'color' | 'ink'> & Partial<Tone>) => {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => (ref.current ? registerTone(ref.current, { color, ink, kind, span, glow }) : undefined), [color, ink, kind, span, glow])
  return <i ref={ref} className="mark" style={{ top: at }} aria-hidden />
}

/** `narrow` overrides parts of the pose on small screens. */
export const PoseMark = ({ at, narrow, ...pose }: MarkerProps & Pose & { narrow?: Pose }) => {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!ref.current) return
    const small = isNarrow.matches ? narrow : undefined
    return registerPose(ref.current, { cup: { ...pose.cup, ...small?.cup }, bag: { ...pose.bag, ...small?.bag }, beans: small?.beans ?? pose.beans })
  })
  return <i ref={ref} className="mark" style={{ top: at }} aria-hidden />
}
