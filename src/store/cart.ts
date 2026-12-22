import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { products } from '../data/products'

export type CartLine = { key: string; productId: string; option: string; quantity: number }

type CartState = {
  lines: CartLine[]
  isOpen: boolean
  add: (productId: string, option: string) => void
  setQuantity: (key: string, quantity: number) => void
  setOpen: (isOpen: boolean) => void
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (productId, option) =>
        set(({ lines }) => {
          const key = `${productId}/${option}`
          const isKnown = lines.some((line) => line.key === key)
          return {
            lines: isKnown
              ? lines.map((line) => (line.key === key ? { ...line, quantity: line.quantity + 1 } : line))
              : [...lines, { key, productId, option, quantity: 1 }],
          }
        }),
      setQuantity: (key, quantity) =>
        set(({ lines }) => ({
          lines: quantity < 1 ? lines.filter((line) => line.key !== key) : lines.map((line) => (line.key === key ? { ...line, quantity } : line)),
        })),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    { name: 'lacet-cart', partialize: ({ lines }) => ({ lines }) },
  ),
)

export const countItems = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0)
export const subtotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * (products.find(({ id }) => id === line.productId)?.price ?? 0), 0)
