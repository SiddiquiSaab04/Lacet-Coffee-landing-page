/**
 * The journey: scenes drop invisible markers into the page, and two fixed layers read them.
 *  - Tone markers colour the backdrop (and the navigation that sits on it).
 *  - Pose markers place the cup, the bag and the beans.
 * A marker is "reached" when it touches the top of the viewport.
 */
export type ToneKind = 'liquid' | 'fold' | 'bloom'
export type Tone = { color: string; ink: string; kind: ToneKind; span: number; glow: number }
/** x/y: fraction of half the viewport. s: fraction of viewport height. Rotations in radians. */
export type Placement = { x: number; y: number; s: number; rx: number; ry: number; rz: number }
export type Pose = { cup?: Partial<Placement>; bag?: Partial<Placement>; beans?: number }

type Marked<T> = { y: number; value: T }
type FullPose = { cup: Placement; bag: Placement; beans: number }

const tones = new Map<HTMLElement, Tone>()
const poses = new Map<HTMLElement, Pose>()
let toneTrack: Marked<Tone>[] = []
let poseTrack: Marked<FullPose>[] = []

const hidden: Placement = { x: 0, y: 2.4, s: 0.5, rx: 0, ry: 0, rz: 0 }

export const registerTone = (element: HTMLElement, tone: Tone) => {
  tones.set(element, tone)
  return () => void tones.delete(element)
}
export const registerPose = (element: HTMLElement, pose: Pose) => {
  poses.set(element, pose)
  return () => void poses.delete(element)
}

const track = <T>(source: Map<HTMLElement, T>): Marked<T>[] => {
  const limit = document.documentElement.scrollHeight - innerHeight
  return [...source]
    .map(([element, value]) => ({ y: Math.min(limit, element.getBoundingClientRect().top + scrollY), value }))
    .sort((a, b) => a.y - b.y)
}

export const measureJourney = () => {
  toneTrack = track(tones)
  let last: FullPose = { cup: hidden, bag: hidden, beans: 0 }
  poseTrack = track(poses).map(({ y, value }) => {
    last = { cup: { ...last.cup, ...value.cup }, bag: { ...last.bag, ...value.bag }, beans: value.beans ?? last.beans }
    return { y, value: last }
  })
}

export const sampleTone = (y: number) => {
  let index = 0
  for (let i = 1; i < toneTrack.length; i++) if (y > toneTrack[i].y - toneTrack[i].value.span * innerHeight) index = i
  const to = toneTrack[index]?.value
  if (!to) return null
  const from = toneTrack[Math.max(0, index - 1)].value
  const start = toneTrack[index].y - to.span * innerHeight
  const progress = index === 0 ? 1 : Math.min(1, Math.max(0, (y - start) / (to.span * innerHeight)))
  return { from, to, progress, index }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixPlacement = (a: Placement, b: Placement, t: number): Placement => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), s: mix(a.s, b.s, t), rx: mix(a.rx, b.rx, t), ry: mix(a.ry, b.ry, t), rz: mix(a.rz, b.rz, t),
})

export const samplePose = (y: number): FullPose | null => {
  if (!poseTrack.length) return null
  let i = 0
  while (i < poseTrack.length - 1 && y > poseTrack[i + 1].y) i++
  const a = poseTrack[i]
  const b = poseTrack[Math.min(poseTrack.length - 1, i + 1)]
  const raw = b.y > a.y ? Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))) : 1
  const t = raw * raw * (3 - 2 * raw)
  return { cup: mixPlacement(a.value.cup, b.value.cup, t), bag: mixPlacement(a.value.bag, b.value.bag, t), beans: mix(a.value.beans, b.value.beans, t) }
}

/** One-off values animated by GSAP and read by the 3D stage. */
export const live = { intro: 0, ready: false }
