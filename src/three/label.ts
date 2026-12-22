import * as THREE from 'three'
import type { Product, ZigzagArt } from '../data/products'

/** Bag artwork atlas: front panel on the left, side panel on the right (matches the model's UVs). */
export const LABEL = { width: 1200, height: 1335, front: 825 }

const drawZigzag = (ctx: CanvasRenderingContext2D, art: ZigzagArt, x: number, y: number, w: number, h: number) => {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate((art.angle * Math.PI) / 180)
  const reach = Math.hypot(w, h)
  const step = w / art.periods / 2
  const segments = Math.ceil(reach / step) + 2
  ctx.lineWidth = art.width
  ctx.lineJoin = 'miter'
  ctx.miterLimit = 8
  for (let lane = 0; lane < art.count; lane++) {
    const top = (lane - (art.count - 1) / 2) * art.gap
    ctx.strokeStyle = art.lanes[lane % art.lanes.length]
    ctx.beginPath()
    for (let i = -segments; i <= segments; i++) ctx.lineTo(i * step, top + (i % 2 ? art.amplitude : -art.amplitude) / 1)
    ctx.stroke()
  }
  ctx.restore()
}

const drawMark = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
  ctx.strokeStyle = color
  ctx.lineWidth = size * 0.17
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const [px, py] of [[0, 0], [1, 0.28], [0, 0.62], [1, 0.94]]) ctx.lineTo(x + px * size, y + py * size)
  ctx.stroke()
}

export const drawLabel = (product: Product) => {
  const { width, height, front } = LABEL
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const { bag, bagInk, art } = product
  ctx.fillStyle = bag
  ctx.fillRect(0, 0, width, height)
  // front: artwork runs off both edges, type sits in the clear field above it
  drawZigzag(ctx, art, 0, 730, front, height - 730)
  drawZigzag(ctx, art, front, 0, width - front, height)
  ctx.fillStyle = bagInk
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.letterSpacing = '-2px'
  ctx.font = '160px Gloock'
  ctx.fillText('Lacet', 104, 372)
  drawMark(ctx, front - 200, 268, 96, bagInk)
  ctx.letterSpacing = '0px'
  const longest = Math.max(...product.name.map((line) => line.length))
  const size = longest > 15 ? 62 : 72
  ctx.font = `${size}px Gloock`
  product.name.forEach((line, i) => ctx.fillText(line, 108, 520 + i * size * 1.06))
  ctx.font = '600 29px "Hanken Grotesk Variable"'
  ctx.fillText(product.weight, 108, 676)
  ctx.textAlign = 'right'
  ctx.fillText('Roasted slowly', front - 104, 676)
  return canvas
}

const cache = new Map<string, THREE.CanvasTexture>()
export const labelTexture = (product: Product) => {
  const known = cache.get(product.id)
  if (known) return known
  const texture = new THREE.CanvasTexture(drawLabel(product))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.flipY = false
  // glTF UVs start at the top left, canvas rows already do too
  cache.set(product.id, texture)
  return texture
}
