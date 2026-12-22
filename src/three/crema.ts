import * as THREE from 'three'

const lattice = Array.from({ length: 65536 }, (_, i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
})
const at = (x: number, y: number) => lattice[((x & 255) + (y & 255) * 256) & 65535]
const noise = (x: number, y: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
  const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u
  const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u
  return top + (bottom - top) * v
}
const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.15 + noise(x * 9, y * 9) * 0.08

const ramp = [[0.28, 70, 30, 12], [0.44, 132, 68, 26], [0.56, 178, 108, 52], [0.72, 222, 170, 108]]
const shade = (value: number) => {
  let i = 0
  while (i < ramp.length - 2 && value > ramp[i + 1][0]) i++
  const [p0, ...a] = ramp[i]
  const [p1, ...b] = ramp[i + 1]
  const t = Math.min(1, Math.max(0, (value - p0) / (p1 - p0)))
  return a.map((c, k) => c + (b[k] - c) * t)
}

/** Swirled espresso crema, stirred around the centre of the cup. */
export const createCrema = (size = 512) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const image = ctx.createImageData(size, size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * 2 - 1
        const v = (y / size) * 2 - 1
        const radius = Math.hypot(u, v)
        const angle = Math.atan2(v, u) + 3.6 * (1 - radius)
        const px = Math.cos(angle) * radius * 2.6 + 20
        const py = Math.sin(angle) * radius * 2.6 + 20
        const warp = fbm(px + 4, py)
        const grain = (at(x * 7 + y, y * 3) - 0.5) * 0.05
        const value = fbm(px + warp * 2.6, py + warp * 2.2) + grain + Math.max(0, radius - 0.86) * 0.7
        const [r, g, b] = shade(value)
        image.data.set([r, g, b, 255], (y * size + x) * 4)
      }
    }
    ctx.putImageData(image, 0, 0)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Soft round blob used as a contact shadow. */
export const createBlob = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 12, 128, 128, 128)
    gradient.addColorStop(0, 'rgba(12,2,4,.85)')
    gradient.addColorStop(0.45, 'rgba(12,2,4,.42)')
    gradient.addColorStop(1, 'rgba(12,2,4,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
  }
  return new THREE.CanvasTexture(canvas)
}
