const hasWebGL = () => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

const params = new URLSearchParams(location.search)
const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8

/** Reduced motion: pinned, scrubbed scenes are swapped for still layouts. `?calm` forces it. */
export const isCalm = params.has('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches
/** Heavy 3D is skipped without WebGL2, on very low memory, or for calm visitors. `?no3d` forces it. */
export const has3D = !isCalm && !params.has('no3d') && deviceMemory > 2 && hasWebGL()
export const isTouch = matchMedia('(hover: none)').matches
