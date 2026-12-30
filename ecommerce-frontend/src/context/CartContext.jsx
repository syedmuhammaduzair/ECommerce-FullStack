import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items])

  const limit = (qty, stock) => Math.max(1, Math.min(qty, stock, 100))
  const add = p => setItems(list => list.some(i => i.id === p.id)
    ? list.map(i => i.id === p.id ? { ...i, ...p, qty: limit(i.qty + 1, p.stock) } : i)
    : [...list, { ...p, qty: 1 }])
  const setQty = (id, qty) => setItems(list => list.map(i => i.id === id ? { ...i, qty: limit(qty, i.stock) } : i))
  const setSize = (id, selectedSize) => setItems(list => list.map(i => i.id === id ? { ...i, selectedSize } : i))
  const remove = id => setItems(list => list.filter(i => i.id !== id))
  const clear = () => setItems([])
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.qty * i.price, 0)

  return <CartContext.Provider value={{ items, add, setQty, setSize, remove, clear, count, total }}>{children}</CartContext.Provider>
}