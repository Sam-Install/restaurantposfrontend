import React, { useState, useEffect, useRef } from 'react'
import { FiCheckCircle, FiAlertCircle, FiBell, FiPlus, FiX, FiVolume2, FiVolumeX, FiFilter } from 'react-icons/fi'
import { MdOutlineRestaurantMenu, MdOutlineLocalFireDepartment } from 'react-icons/md'
import { TbChefHat, TbMeat, TbFish, TbBowlChopsticks, TbBread, TbCup, TbCoffee, TbBottle } from 'react-icons/tb'
import { LuLeaf, LuSalad, LuTimer } from 'react-icons/lu'
import { PiCookingPotLight } from 'react-icons/pi'
import { GiPotato } from 'react-icons/gi'
import { BsDroplet } from 'react-icons/bs'
import { useApp } from '../context/AppContext'

// ── Icon map ──────────────────────────────────────────────────
const ICON_MAP = {
  TbMeat, TbFish, TbBowlChopsticks, TbBread, TbCup, TbCoffee, TbBottle,
  LuLeaf, LuSalad, PiCookingPotLight, GiPotato, BsDroplet,
}

// ── Menu items pool (for manual ticket creation) ──────────────
const MENU_ITEMS_POOL = [
  { name: 'Nyama Choma',    icon: 'TbMeat',           color: '#993C1D' },
  { name: 'Tilapia Fry',    icon: 'TbFish',           color: '#185FA5' },
  { name: 'Pilau Large',    icon: 'TbBowlChopsticks', color: '#854F0B' },
  { name: 'Chips Masala',   icon: 'GiPotato',          color: '#D85A30' },
  { name: 'Ugali+Sukuma',   icon: 'LuLeaf',            color: '#3B6D11' },
  { name: 'Biryani',        icon: 'TbBowlChopsticks',  color: '#993C1D' },
  { name: 'Fresh Juice',    icon: 'TbCup',             color: '#D85A30' },
  { name: 'Chai Maziwa',    icon: 'TbCoffee',          color: '#854F0B' },
  { name: 'Tusker Beer',    icon: 'TbBottle',           color: '#BA7517' },
  { name: 'Samosa × 3',    icon: 'PiCookingPotLight',  color: '#D85A30' },
  { name: 'Mandazi × 3',   icon: 'TbBread',            color: '#BA7517' },
  { name: 'Fruit Salad',   icon: 'LuSalad',            color: '#3B6D11' },
]

const WAITERS = ['Grace', 'Amina', 'Brian', 'Kevin', 'Lucy']

const COLS = [
  { key: 'new',     label: 'New Orders',     accent: '#E24B4A', bg: '#FCEBEB', dot: '#E24B4A' },
  { key: 'cooking', label: 'In Progress',    accent: '#BA7517', bg: '#FAEEDA', dot: '#BA7517' },
  { key: 'ready',   label: 'Ready to Serve', accent: '#1D9E75', bg: '#f0faf5', dot: '#1D9E75' },
]

const ACTION_LABEL = { new: 'Start Cooking', cooking: 'Mark Ready', ready: 'Served ✓' }
const ACTION_COLOR = { new: '#D85A30', cooking: '#BA7517', ready: '#1D9E75' }
const METHOD_COLOR = { mpesa: '#1D9E75', cash: '#BA7517', card: '#185FA5' }

let manualCounter = 2000

function elapsed(ms) {
  const min = Math.floor((Date.now() - ms) / 60000)
  if (min < 60) return `${min}m`
  return `${Math.floor(min / 60)}h ${min % 60}m`
}
function urgency(ms) {
  const min = Math.floor((Date.now() - ms) / 60000)
  if (min >= 20) return 'danger'
  if (min >= 10) return 'warn'
  return 'ok'
}

// ── Add Ticket Modal (manual, kitchen-side) ───────────────────
function AddTicketModal({ onClose, onAdd }) {
  const [items,  setItems]  = useState([{ menu: MENU_ITEMS_POOL[0], qty: 1, notes: '' }])
  const [waiter, setWaiter] = useState(WAITERS[0])

  const addItem    = () => setItems(p => [...p, { menu: MENU_ITEMS_POOL[0], qty: 1, notes: '' }])
  const removeItem = (i) => setItems(p => p.filter((_, idx) => idx !== i))
  const setItem    = (i, key, val) => setItems(p => p.map((it, idx) => idx === i ? { ...it, [key]: val } : it))

  const sel = { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box' }

  const handleSubmit = () => {
    const id = `#M${manualCounter++}`
    onAdd({
      id,
      status: 'new',
      createdAt: Date.now(),
      method: 'cash',
      note: '',
      subtotal: 0, vat: 0, total: 0,
      items: items.map(it => ({ name: it.menu.name, qty: it.qty, notes: it.notes, icon: it.menu.icon, color: it.menu.color })),
    })
    onClose()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 18, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 32px 80px rgba(0,0,0,0.22)' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid #f0f0ec', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: '#fff', zIndex: 5 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#111' }}>New Kitchen Ticket</div>
          <button onClick={onClose} style={{ background: '#f5f5f0', border: 'none', borderRadius: '50%', width: 30, height: 30, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}><FiX size={15} /></button>
        </div>

        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={lbl}>Waiter</label>
            <select value={waiter} onChange={e => setWaiter(e.target.value)} style={sel}>
              {WAITERS.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={lbl}>Items</label>
              <button onClick={addItem} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#1D9E75', background: '#f0faf5', border: '1px solid #9FE1CB', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                <FiPlus size={12} /> Add item
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((it, i) => (
                <div key={i} style={{ background: '#f8f8f5', borderRadius: 10, padding: '10px 12px', border: '1px solid #ececec' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <select value={it.menu.name} onChange={e => { const m = MENU_ITEMS_POOL.find(x => x.name === e.target.value); if (m) setItem(i, 'menu', m) }} style={{ ...sel, background: '#fff' }}>
                      {MENU_ITEMS_POOL.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                    </select>
                    <input type="number" min="1" max="20" value={it.qty} onChange={e => setItem(i, 'qty', Math.max(1, +e.target.value))} style={{ ...sel, background: '#fff', textAlign: 'center' }} />
                    <button onClick={() => removeItem(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#e55', padding: 4, display: items.length > 1 ? 'flex' : 'none' }}>
                      <FiX size={14} />
                    </button>
                  </div>
                  <input value={it.notes} onChange={e => setItem(i, 'notes', e.target.value)} placeholder="Special notes (optional)…" style={{ ...sel, background: '#fff', fontSize: 12 }} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button onClick={onClose} style={{ flex: 1, padding: 11, borderRadius: 8, border: '1.5px solid #e0e0d8', background: '#fff', color: '#555', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
            <button onClick={handleSubmit} style={{ flex: 2, padding: 11, borderRadius: 8, border: 'none', background: '#D85A30', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <TbChefHat size={16} /> Send to Kitchen
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Timer Badge ───────────────────────────────────────────────
function TimerBadge({ createdAt }) {
  const [, fu] = useState(0)
  useEffect(() => { const id = setInterval(() => fu(n => n + 1), 30000); return () => clearInterval(id) }, [])
  const u = urgency(createdAt)
  const c = { danger: { bg: '#FCEBEB', color: '#A32D2D' }, warn: { bg: '#FAEEDA', color: '#633806' }, ok: { bg: '#f0faf5', color: '#085041' } }[u]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, background: c.bg, color: c.color, borderRadius: 6, padding: '3px 8px' }}>
      <LuTimer size={12} />{elapsed(createdAt)}
    </div>
  )
}

// ── Ticket Card ───────────────────────────────────────────────
function TicketCard({ ticket, onAdvance, onDelete }) {
  const u = urgency(ticket.createdAt)
  const isUrgent = u === 'danger', isWarn = u === 'warn'

  return (
    <div style={{ background: '#fff', border: `1.5px solid ${isUrgent ? '#f0a080' : isWarn ? '#FAC775' : '#e8e8e3'}`, borderTop: `3px solid ${isUrgent ? '#E24B4A' : isWarn ? '#BA7517' : '#1D9E75'}`, borderRadius: 12, padding: '14px 14px', display: 'flex', flexDirection: 'column', gap: 10, boxShadow: isUrgent ? '0 0 0 3px rgba(226,75,74,0.08)' : 'none' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#111', letterSpacing: '-0.3px' }}>{ticket.id}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: METHOD_COLOR[ticket.method] || '#888', background: '#f5f5f0', borderRadius: 5, padding: '1px 7px', textTransform: 'uppercase' }}>{ticket.method || 'cash'}</span>
            {ticket.total > 0 && <span style={{ fontSize: 10, color: '#aaa' }}>KES {ticket.total.toLocaleString()}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <TimerBadge createdAt={ticket.createdAt} />
          <button onClick={() => onDelete(ticket.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ccc', padding: 2, display: 'flex' }} title="Remove ticket">
            <FiX size={14} />
          </button>
        </div>
      </div>

      {/* Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ticket.items.map((item, i) => {
          const Icon = ICON_MAP[item.icon] || TbMeat
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={15} color={item.color} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>
                  <span style={{ background: '#1a1a1a', color: '#fff', borderRadius: 4, padding: '0px 5px', fontSize: 11, fontWeight: 800, marginRight: 5 }}>×{item.qty}</span>
                  {item.name}
                </div>
                {item.notes && (
                  <div style={{ fontSize: 11, color: '#BA7517', display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
                    <FiAlertCircle size={10} /> {item.notes}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Note */}
      {ticket.note && (
        <div style={{ fontSize: 11, color: '#888', background: '#f8f8f5', borderRadius: 6, padding: '5px 8px', fontStyle: 'italic' }}>
          📝 {ticket.note}
        </div>
      )}

      {/* Action */}
      <button onClick={() => onAdvance(ticket.id)} style={{ width: '100%', padding: '9px 0', borderRadius: 8, border: 'none', background: ACTION_COLOR[ticket.status], color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {ticket.status === 'new'     && <MdOutlineLocalFireDepartment size={15} />}
        {ticket.status === 'cooking' && <FiCheckCircle size={14} />}
        {ticket.status === 'ready'   && <FiBell size={14} />}
        {ACTION_LABEL[ticket.status]}
      </button>
    </div>
  )
}

// ── Main Kitchen ──────────────────────────────────────────────
const Kitchen = () => {
  const { kitchenTickets, advanceTicket, deleteTicket, showToast } = useApp()
  const [showAdd,    setShowAdd]    = useState(false)
  const [soundOn,    setSoundOn]    = useState(true)
  const [filterWaiter, setFilterWaiter] = useState('All')
  const [showFilter, setShowFilter] = useState(false)
  const [localTickets, setLocalTickets] = useState([]) // for manually added tickets
  const [, fu] = useState(0)
  const prevNew = useRef(kitchenTickets.filter(t => t.status === 'new').length)

  useEffect(() => { const id = setInterval(() => fu(n => n + 1), 30000); return () => clearInterval(id) }, [])

  // Beep on new orders arriving from POS
  useEffect(() => {
    const newCount = kitchenTickets.filter(t => t.status === 'new').length
    if (soundOn && newCount > prevNew.current) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)()
        const osc = ctx.createOscillator(), gain = ctx.createGain()
        osc.connect(gain); gain.connect(ctx.destination)
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.3, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
        osc.start(); osc.stop(ctx.currentTime + 0.4)
      } catch {}
    }
    prevNew.current = newCount
  }, [kitchenTickets, soundOn])

  // Combine context tickets + manual tickets
  const allTickets = [...kitchenTickets, ...localTickets]

  const handleAdvance = (id) => {
    // Check if it's a manual ticket
    if (localTickets.find(t => t.id === id)) {
      const NEXT = { new: 'cooking', cooking: 'ready' }
      setLocalTickets(prev => {
        const t = prev.find(t => t.id === id)
        if (t?.status === 'ready') return prev.filter(t => t.id !== id)
        return prev.map(t => t.id === id ? { ...t, status: NEXT[t.status] } : t)
      })
    } else {
      advanceTicket(id)
    }
  }

  const handleDelete = (id) => {
    if (localTickets.find(t => t.id === id)) {
      setLocalTickets(prev => prev.filter(t => t.id !== id))
    } else {
      deleteTicket(id)
    }
  }

  const handleAddManual = (ticket) => {
    setLocalTickets(prev => [ticket, ...prev])
    showToast(`Ticket ${ticket.id} added to kitchen`)
  }

  const counts = { new: 0, cooking: 0, ready: 0 }
  allTickets.forEach(t => { if (counts[t.status] !== undefined) counts[t.status]++ })
  const totalItems = allTickets.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0)

  return (
    <div style={{ minHeight: '100%', background: '#f0f0ec', fontFamily: "'DM Sans','Helvetica Neue',sans-serif", display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{ background: '#1a1a1a', borderBottom: '1px solid #2a2a2a', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <TbChefHat size={22} color="#1D9E75" />
          <span style={{ fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '-0.3px' }}>Kitchen Display</span>
          <div style={{ width: 1, height: 22, background: '#333', margin: '0 4px' }} />
          <span style={{ fontSize: 12, color: '#aaa' }}>{allTickets.length} active · {totalItems} items</span>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {counts.new > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#FCEBEB', color: '#A32D2D', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>
              <FiBell size={12} /> {counts.new} new
            </div>
          )}

          {/* Sound toggle */}
          <button onClick={() => setSoundOn(s => !s)} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#2a2a2a', color: soundOn ? '#1D9E75' : '#666', border: `1px solid ${soundOn ? '#1D9E75' : '#444'}`, borderRadius: 8, padding: '6px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
            {soundOn ? <FiVolume2 size={15} /> : <FiVolumeX size={15} />}
          </button>

          {/* Clock */}
          <div style={{ fontSize: 12, color: '#888', fontFamily: 'monospace', minWidth: 42 }}>
            {new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
          </div>

          {/* Add ticket manually */}
          <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            <FiPlus size={14} /> New ticket
          </button>
        </div>
      </div>

      {/* Kanban */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, padding: '18px 20px', flex: 1, alignItems: 'start', overflowY: 'auto' }}>
        {COLS.map(col => {
          const colTickets = allTickets.filter(t => t.status === col.key)
          return (
            <div key={col.key}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.dot }} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1a1a1a' }}>{col.label}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, background: col.bg, color: col.accent, borderRadius: 20, padding: '2px 10px' }}>
                  {colTickets.length}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {colTickets.length === 0 && (
                  <div style={{ background: '#fff', border: '1.5px dashed #e0e0d8', borderRadius: 12, padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <MdOutlineRestaurantMenu size={28} color="#e0e0d8" />
                    <span style={{ fontSize: 12, color: '#ccc' }}>No tickets</span>
                  </div>
                )}
                {colTickets.map(t => (
                  <TicketCard key={t.id} ticket={t} onAdvance={handleAdvance} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {showAdd && <AddTicketModal onClose={() => setShowAdd(false)} onAdd={handleAddManual} />}
    </div>
  )
}

const lbl = { display: 'block', fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 6, letterSpacing: '0.2px' }

export default Kitchen