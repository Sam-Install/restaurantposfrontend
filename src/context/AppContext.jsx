import { createContext, useContext, useState, useCallback, useRef } from 'react'

const AppContext = createContext(null)

const VAT_RATE = 0.16
let orderCounter = 1090

// ── Seed data so Kitchen and Dashboard aren't empty on first load ──
const INITIAL_TICKETS = [
  {
    id: '#1085', status: 'new', createdAt: Date.now() - 2 * 60000, method: 'mpesa',
    items: [
      { name: 'Nyama Choma', qty: 2, notes: 'Well done', icon: 'TbMeat',           color: '#993C1D' },
      { name: 'Pilau Large', qty: 1, notes: '',           icon: 'TbBowlChopsticks', color: '#854F0B' },
    ],
    subtotal: 400, vat: 64, total: 464,
  },
  {
    id: '#1086', status: 'cooking', createdAt: Date.now() - 12 * 60000, method: 'cash',
    items: [
      { name: 'Tilapia Fry',  qty: 1, notes: 'No chilli', icon: 'TbFish',   color: '#185FA5' },
      { name: 'Chips Masala', qty: 2, notes: '',           icon: 'GiPotato', color: '#D85A30' },
    ],
    subtotal: 240, vat: 38, total: 278,
  },
  {
    id: '#1087', status: 'ready', createdAt: Date.now() - 22 * 60000, method: 'card',
    items: [
      { name: 'Biryani',     qty: 2, notes: 'Extra spicy', icon: 'TbBowlChopsticks', color: '#854F0B' },
      { name: 'Fresh Juice', qty: 2, notes: '',             icon: 'TbCup',            color: '#D85A30' },
    ],
    subtotal: 420, vat: 67, total: 487,
  },
]

const INITIAL_HISTORY = [
  { id: '#1082', method: 'mpesa', items: [{ name: 'Nyama Choma', qty: 1 }, { name: 'Tusker Beer', qty: 2 }], subtotal: 270, vat: 43, total: 313, completedAt: Date.now() - 30 * 60000 },
  { id: '#1083', method: 'cash',  items: [{ name: 'Pilau Large', qty: 2 }, { name: 'Soda', qty: 1 }],        subtotal: 250, vat: 40, total: 290, completedAt: Date.now() - 50 * 60000 },
  { id: '#1084', method: 'card',  items: [{ name: 'Biryani', qty: 1 }],                                        subtotal: 130, vat: 21, total: 151, completedAt: Date.now() - 70 * 60000 },
]

export function AppProvider({ children }) {
  const [kitchenTickets, setKitchenTickets] = useState(INITIAL_TICKETS)
  const [orderHistory,   setOrderHistory]   = useState(INITIAL_HISTORY)
  const [toast,          setToast]          = useState(null) // { msg, action: { label, path } }

  // ── Toast helper ──────────────────────────────────────────
  const showToast = useCallback((msg, action = null) => {
    setToast({ msg, action })
    setTimeout(() => setToast(null), 3500)
  }, [])

  // ── Called from POS after payment confirmed ───────────────
  // Returns the new order id
  const sendToKitchen = useCallback((orderItems, method, note, subtotal, vat, total) => {
    const id = `#${orderCounter++}`

    const ITEM_ICONS = {
      'Nyama Choma':    { icon: 'TbMeat',           color: '#993C1D' },
      'Tilapia Fry':    { icon: 'TbFish',            color: '#185FA5' },
      'Pilau Large':    { icon: 'TbBowlChopsticks',  color: '#854F0B' },
      'Chips Masala':   { icon: 'GiPotato',           color: '#D85A30' },
      'Ugali + Sukuma': { icon: 'LuLeaf',             color: '#3B6D11' },
      'Biryani':        { icon: 'TbBowlChopsticks',   color: '#993C1D' },
      'Fresh Juice':    { icon: 'TbCup',              color: '#D85A30' },
      'Chai Maziwa':    { icon: 'TbCoffee',           color: '#854F0B' },
      'Tusker Beer':    { icon: 'TbBottle',            color: '#BA7517' },
      'Samosa × 3':     { icon: 'PiCookingPotLight',  color: '#D85A30' },
      'Mandazi × 3':    { icon: 'TbBread',            color: '#BA7517' },
      'Fruit Salad':    { icon: 'LuSalad',            color: '#3B6D11' },
      'Bhajia':         { icon: 'PiCookingPotLight',  color: '#D85A30' },
      'Soup ya Kuku':   { icon: 'TbCup',              color: '#854F0B' },
      'Soda':           { icon: 'TbBottle',            color: '#185FA5' },
      'Water 500ml':    { icon: 'BsDroplet',           color: '#185FA5' },
    }

    const ticket = {
      id,
      status: 'new',
      createdAt: Date.now(),
      method,
      note: note || '',
      subtotal,
      vat,
      total,
      items: orderItems.map(i => ({
        name:  i.name,
        qty:   i.qty,
        notes: '',
        icon:  ITEM_ICONS[i.name]?.icon  || 'TbMeat',
        color: ITEM_ICONS[i.name]?.color || '#993C1D',
      })),
    }

    setKitchenTickets(prev => [ticket, ...prev])
    return id
  }, [])

  // ── Called from Kitchen when cook advances a ticket ───────
  const advanceTicket = useCallback((id) => {
    const NEXT = { new: 'cooking', cooking: 'ready' }

    setKitchenTickets(prev => {
      const ticket = prev.find(t => t.id === id)
      if (!ticket) return prev

      if (ticket.status === 'ready') {
        // Move to completed history
        setOrderHistory(h => [
          {
            id: ticket.id,
            method: ticket.method,
            items: ticket.items,
            subtotal: ticket.subtotal || 0,
            vat: ticket.vat || 0,
            total: ticket.total || 0,
            completedAt: Date.now(),
          },
          ...h,
        ])
        return prev.filter(t => t.id !== id)
      }

      return prev.map(t => t.id === id ? { ...t, status: NEXT[t.status] } : t)
    })
  }, [])

  // ── Called from Kitchen to remove a ticket ────────────────
  const deleteTicket = useCallback((id) => {
    setKitchenTickets(prev => prev.filter(t => t.id !== id))
  }, [])

  const newOrdersBadge = kitchenTickets.filter(t => t.status === 'new').length

  return (
    <AppContext.Provider value={{
      // State
      kitchenTickets,
      orderHistory,
      newOrdersBadge,
      toast,
      // Actions
      sendToKitchen,
      advanceTicket,
      deleteTicket,
      showToast,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}