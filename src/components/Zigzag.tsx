/** Zigzag path data: `bends` corners swinging between the two edges of a box. */
export const zigzagPath = (width: number, height: number, bends: number, direction: 'down' | 'across' = 'down', inset = 0) =>
  Array.from({ length: bends + 1 }, (_, i) => {
    const along = i / bends
    const side = i % 2 ? 1 - inset : inset
    const [x, y] = direction === 'down' ? [side * width, along * height] : [along * width, side * height]
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
  }).join('')

export const Mark = ({ className = '' }: { className?: string }) => (
  <svg className={`logo-mark ${className}`} viewBox="0 0 40 40" aria-hidden>
    <path d="M6 5 34 14 6 26 34 36" pathLength={1} />
  </svg>
)
