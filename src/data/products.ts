export type ZigzagArt = {
  /** colours of the parallel lanes, repeated top to bottom */
  lanes: string[]
  width: number
  gap: number
  amplitude: number
  periods: number
  count: number
  angle: number
}

export type Product = {
  id: string
  /** first line is set filled, second line outlined */
  name: [string, string]
  note: string
  price: number
  weight: string
  options: [string, string]
  image: string
  /** scene */
  bg: string
  ink: string
  /** packaging */
  bag: string
  bagInk: string
  art: ZigzagArt
}

export const products: Product[] = [
  {
    id: 'dark-chocolate-espresso', name: ['Dark Chocolate', 'Espresso'],
    note: 'Bitter cacao first, then molasses. It finishes dry, like the last square of the bar.',
    price: 21, weight: '250 g', options: ['Whole bean', 'Ground'], image: '/img/espresso_choc.webp',
    bg: '#2a120b', ink: '#f1e2c6', bag: '#bf8248', bagInk: '#2a120b',
    art: { lanes: ['#2a120b'], width: 15, gap: 34, amplitude: 60, periods: 5, count: 16, angle: 0 },
  },
  {
    id: 'pistachio-cream-latte', name: ['Pistachio Cream', 'Latte'],
    note: 'Roasted pistachio folded into sweet milk. Green, buttery and faintly salted.',
    price: 24, weight: '250 g', options: ['Whole bean', 'Ground'], image: '/img/pistachio.webp',
    bg: '#b3be7e', ink: '#3b0a15', bag: '#4c5a26', bagInk: '#f1e6c8',
    art: { lanes: ['#c3cc92', '#f1e6c8', '#8f9d54'], width: 44, gap: 62, amplitude: 120, periods: 2, count: 9, angle: 0 },
  },
  {
    id: 'vanilla-caramel-cold-brew', name: ['Vanilla Caramel', 'Cold Brew'],
    note: 'Steeped for eighteen hours, then rounded with vanilla and a dark, slow caramel.',
    price: 22, weight: '300 g', options: ['Coarse ground', 'Steep bags'], image: '/img/coldbrew.webp',
    bg: '#ead6af', ink: '#34160c', bag: '#34160c', bagInk: '#ead6af',
    art: { lanes: ['#c07a35', '#ead6af', '#7d3f14'], width: 20, gap: 40, amplitude: 70, periods: 4, count: 20, angle: 90 },
  },
  {
    id: 'hazelnut-mocha', name: ['Hazelnut', 'Mocha'],
    note: 'Toasted hazelnut under milk chocolate, with the weight of a dessert and half the sugar.',
    price: 22, weight: '250 g', options: ['Whole bean', 'Ground'], image: '/img/mocha.webp',
    bg: '#bb7d48', ink: '#240e07', bag: '#efdfc0', bagInk: '#3a1a0f',
    art: { lanes: ['#3a1a0f', '#bb7d48', '#7a4322'], width: 58, gap: 60, amplitude: 90, periods: 3, count: 8, angle: 0 },
  },
  {
    id: 'rose-cardamom-latte', name: ['Rose', 'Cardamom Latte'],
    note: 'Damask rose on the nose, green cardamom at the back. Quiet, warm and a little formal.',
    price: 25, weight: '250 g', options: ['Whole bean', 'Ground'], image: '/img/rose.webp',
    bg: '#5b1223', ink: '#f3dccb', bag: '#dcb0a0', bagInk: '#5b1223',
    art: { lanes: ['#5b1223', '#8e2b3f'], width: 8, gap: 20, amplitude: 150, periods: 2, count: 30, angle: 0 },
  },
  {
    id: 'classic-signature-espresso', name: ['Classic Signature', 'Espresso'],
    note: 'The house roast. Red cherry, brown sugar and a crema that holds for four minutes.',
    price: 19, weight: '250 g', options: ['Whole bean', 'Ground'], image: '/img/signature.webp',
    bg: '#e2c89d', ink: '#4a0d1a', bag: '#560e1e', bagInk: '#f1e2c6',
    art: { lanes: ['#f1e2c6'], width: 70, gap: 400, amplitude: 150, periods: 2, count: 3, angle: 0 },
  },
  {
    id: 'salted-caramel-frappe', name: ['Salted Caramel', 'Frappe'],
    note: 'Blend it with ice. Burnt sugar, sea salt and cream thick enough to need the straw.',
    price: 23, weight: '400 g', options: ['Blend mix', 'Ground'], image: '/img/frappe.webp',
    bg: '#4b2517', ink: '#f3dfbd', bag: '#e5bd7c', bagInk: '#4b2517',
    art: { lanes: ['#7d3f14', '#f7ebd2', '#bf7430'], width: 26, gap: 44, amplitude: 60, periods: 4, count: 26, angle: 32 },
  },
  {
    id: 'iced-matcha-coffee-fusion', name: ['Iced Matcha', 'Coffee Fusion'],
    note: 'Ceremonial matcha meets a single shot. Grass and cocoa, and neither one wins.',
    price: 26, weight: '200 g', options: ['Whisk set', 'Sachets'], image: '/img/matcha.webp',
    bg: '#cbd2a0', ink: '#2a120b', bag: '#5d7331', bagInk: '#f3ead0',
    art: { lanes: ['#f3ead0', '#f3ead0', '#33160a'], width: 34, gap: 52, amplitude: 46, periods: 6, count: 10, angle: 0 },
  },
  {
    id: 'black-cherry-cascara', name: ['Black Cherry', 'Cascara'],
    note: 'Brewed from the dried skin of the coffee cherry. Tart, red and closer to wine than coffee.',
    price: 20, weight: '180 g', options: ['Loose leaf', 'Steep bags'], image: '/img/cascara.webp',
    bg: '#f0e2c5', ink: '#5b1223', bag: '#8a1a31', bagInk: '#dfe3b8',
    art: { lanes: ['#c3cc92', '#4a0d1a'], width: 30, gap: 46, amplitude: 110, periods: 3, count: 14, angle: -24 },
  },
]

export const fullName = (product: Product) => product.name.join(' ')
export const formatPrice = (value: number) => `$${value}`
