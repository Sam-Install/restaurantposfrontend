import React, { useState, useEffect } from 'react'

import { FiPlus, FiX, FiUsers, FiClock, FiEdit2, FiCheckCircle, FiTrash2, FiGrid, FiList } from 'react-icons/fi'
import { MdTableRestaurant } from 'react-icons/md'
import { IoPhonePortraitOutline } from 'react-icons/io5'
import { BsCashCoin, BsCreditCard2Back } from 'react-icons/bs'
import { TbMeat, TbFish, TbBowlChopsticks, TbBottle, TbCoffee } from 'react-icons/tb'
import { LuLeaf } from 'react-icons/lu'
import { PiCookingPotLight } from 'react-icons/pi'
import { GiPotato } from 'react-icons/gi'

// ── Data ──────────────────────────────────────────────────────────────────────
const FLOORS = ['Main Hall', 'Terrace', 'VIP Room']
const WAITERS = ['Grace', 'Amina', 'Brian', 'Kevin', 'Lucy']

const INITIAL_TABLES = [
  { id: 'T1', number: 'T1', floor: 'Main Hall', seats: 4, status: 'occupied',  guests: 3, waiter: 'Grace',  openedAt: Date.now() - 45 * 60000, order: { id: '#1079', items: [{ name: 'Nyama Choma', qty: 2, icon: TbMeat, color: '#993C1D' }, { name: 'Pilau Large', qty: 1, icon: TbBowlChopsticks, color: '#854F0B' }], subtotal: 400, vat: 64, total: 464, status: 'cooking' } },
  { id: 'T2', number: 'T2', floor: 'Main Hall', seats: 4, status: 'available', guests: 0, waiter: null, openedAt: null },
  { id: 'T3', number: 'T3', floor: 'Main Hall', seats: 2, status: 'occupied',  guests: 2, waiter: 'Grace',  openedAt: Date.now() - 12 * 60000, order: { id: '#1085', items: [{ name: 'Chai Maziwa', qty: 2, icon: TbCoffee, color: '#854F0B' }], subtotal: 60, vat: 10, total: 70, status: 'ready' } },
  { id: 'T4', number: 'T4', floor: 'Main Hall', seats: 6, status: 'pay',       guests: 5, waiter: 'Amina',  openedAt: Date.now() - 78 * 60000, order: { id: '#1083', items: [{ name: 'Biryani', qty: 2, icon: TbBowlChopsticks, color: '#854F0B' }, { name: 'Tilapia Fry', qty: 2, icon: TbFish, color: '#185FA5' }, { name: 'Chai Maziwa', qty: 2, icon: TbCoffee, color: '#854F0B' }], subtotal: 740, vat: 118, total: 858, status: 'ready' } },
  { id: 'T5', number: 'T5', floor: 'Main Hall', seats: 4, status: 'available', guests: 0, waiter: null, openedAt: null },
  { id: 'T6', number: 'T6', floor: 'Main Hall', seats: 4, status: 'reserved',  guests: 0, waiter: null, openedAt: null, reservedFor: 'Kamau', reservedAt: '7:00 PM' },
  { id: 'T7', number: 'T7', floor: 'Terrace',   seats: 4, status: 'occupied',  guests: 4, waiter: 'Brian',  openedAt: Date.now() - 30 * 60000, order: { id: '#1080', items: [{ name: 'Ugali + Sukuma', qty: 4, icon: LuLeaf, color: '#3B6D11' }], subtotal: 280, vat: 45, total: 325, status: 'cooking' } },
  { id: 'T8', number: 'T8', floor: 'Terrace',   seats: 2, status: 'available', guests: 0, waiter: null, openedAt: null },
  { id: 'T9', number: 'T9', floor: 'Terrace',   seats: 6, status: 'available', guests: 0, waiter: null, openedAt: null },
  { id: 'V1', number: 'V1', floor: 'VIP Room',  seats: 8, status: 'available', guests: 0, waiter: null, openedAt: null },
  { id: 'V2', number: 'V2', floor: 'VIP Room',  seats: 8, status: 'occupied',  guests: 6, waiter: 'Brian',  openedAt: Date.now() - 55 * 60000, order: { id: '#1081', items: [{ name: 'Nyama Choma', qty: 3, icon: TbMeat, color: '#993C1D' }, { name: 'Chips Masala', qty: 2, icon: GiPotato, color: '#D85A30' }, { name: 'Samosa × 3', qty: 2, icon: PiCookingPotLight, color: '#D85A30' }], subtotal: 690, vat: 110, total: 800, status: 'pay' } },
]

const STATUS_CONFIG = {
  available: { label: 'Available',    bg: '#f0faf5', border: '#9FE1CB', dot: '#1D9E75', text: '#085041' },
  occupied:  { label: 'Occupied',     bg: '#fff5f0', border: '#f0a080', dot: '#D85A30', text: '#993C1D' },
  pay:       { label: 'Ready to pay', bg: '#fffbf0', border: '#FAC775', dot: '#BA7517', text: '#633806' },
  reserved:  { label: 'Reserved',     bg: '#eff8ff', border: '#85B7EB', dot: '#185FA5', text: '#0C447C' },
}

const ORDER_STATUS = {
  pending: { label: 'Pending', color: '#888'    },
  cooking: { label: 'Cooking', color: '#BA7517' },
  ready:   { label: 'Ready',   color: '#1D9E75' },
  pay:     { label: 'Pay now', color: '#E24B4A' },
}

const fmt = (n) => `KES ${Number(n).toLocaleString('en-KE')}`

function elapsed(ms) {
  if (!ms) return ''
  const min = Math.floor((Date.now() - ms) / 60000)
  if (min < 60) return `${min}m`
  return `${Math.floor(min / 60)}h ${min % 60}m`
}

// ── Add Table Modal ───────────────────────────────────────────────────────────
function AddTableModal({ tables, onClose, onAdd }) {
  const [number, setNumber] = useState('')
  const [floor,  setFloor]  = useState('Main Hall')
  const [seats,  setSeats]  = useState(4)
  const [error,  setError]  = useState('')

  const inputStyle = { width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box' }
  const selStyle   = { ...inputStyle, appearance: 'none', cursor: 'pointer' }

  const handleAdd = () => {
    if (!number.trim()) { setError('Table number is required'); return }
    if (tables.find(t => t.number.toLowerCase() === number.trim().toLowerCase())) { setError('Table number already exists'); return }
    onAdd({ id: number.trim(), number: number.trim(), floor, seats: Number(seats), status: 'available', guests: 0, waiter: null, openedAt: null })
    onClose()
  }

  return (
    <div style={OVL}>
      <div style={{ ...MOD, maxWidth: 360 }}>
        <div style={MH}>
          <span style={MT}>Add new table</span>
          <button onClick={onClose} style={CLB}><FiX size={17} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={LBL}>Table number / name *</label>
            <input value={number} onChange={e => { setNumber(e.target.value); setError('') }} placeholder="e.g. T10 or Patio 1" style={{ ...inputStyle, borderColor: error ? '#e55' : '#e0e0d8' }} />
            {error && <div style={{ fontSize: 11, color: '#e55', marginTop: 4 }}>{error}</div>}
          </div>
          <div>
            <label style={LBL}>Floor / section</label>
            <select value={floor} onChange={e => setFloor(e.target.value)} style={selStyle}>
              {FLOORS.map(f => <option key={f} value={f}>{f}</option>)}
              <option value="Bar">Bar</option>
              <option value="Outdoor">Outdoor</option>
            </select>
          </div>
          <div>
            <label style={LBL}>Seat capacity</label>
            <input type="number" min="1" max="20" value={seats} onChange={e => setSeats(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
            <button onClick={onClose} style={SEC_BTN}>Cancel</button>
            <button onClick={handleAdd} style={PRI_BTN}><FiPlus size={14} /> Add table</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Reserve Table Modal ───────────────────────────────────────────────────────
function ReserveModal({ table, onClose, onReserve }) {
  const [name, setName] = useState('')
  const [time, setTime] = useState('')
  const [phone, setPhone] = useState('')

  const inputStyle = { width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box' }

  return (
    <div style={OVL}>
      <div style={{ ...MOD, maxWidth: 360 }}>
        <div style={MH}>
          <span style={MT}>Reserve {table.number}</span>
          <button onClick={onClose} style={CLB}><FiX size={17} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={LBL}>Guest name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Kamau" style={inputStyle} />
          </div>
          <div>
            <label style={LBL}>Arrival time *</label>
            <input value={time} onChange={e => setTime(e.target.value)} placeholder="e.g. 7:00 PM" style={inputStyle} />
          </div>
          <div>
            <label style={LBL}>Phone <span style={{ color: '#bbb', fontWeight: 400 }}>(optional)</span></label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={SEC_BTN}>Cancel</button>
            <button onClick={() => { if (name && time) { onReserve(table.id, name, time); onClose() } }} style={{ ...PRI_BTN, background: '#185FA5' }}>
              Confirm reservation
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Open Table Modal ──────────────────────────────────────────────────────────
function OpenTableModal({ table, onClose, onOpen }) {
  const [guests, setGuests] = useState(1)
  const [waiter, setWaiter] = useState(WAITERS[0])

  const selStyle = { width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box', appearance: 'none' }

  return (
    <div style={OVL}>
      <div style={{ ...MOD, maxWidth: 340 }}>
        <div style={MH}>
          <span style={MT}>Open {table.number}</span>
          <button onClick={onClose} style={CLB}><FiX size={17} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={LBL}>Number of guests</label>
            <select value={guests} onChange={e => setGuests(+e.target.value)} style={selStyle}>
              {Array.from({ length: table.seats }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>
          <div>
            <label style={LBL}>Assign waiter</label>
            <select value={waiter} onChange={e => setWaiter(e.target.value)} style={selStyle}>
              {WAITERS.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={SEC_BTN}>Cancel</button>
            <button onClick={() => { onOpen(table.id, guests, waiter); onClose() }} style={PRI_BTN}>
              <FiPlus size={14} /> Open Table
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Table Drawer ──────────────────────────────────────────────────────────────
function TableDrawer({ table, onClose, onStatusChange, onDelete, onReserve }) {
  const cfg = STATUS_CONFIG[table.status]
  const [payMethod,   setPayMethod]   = useState(null)
  const [showReserve, setShowReserve] = useState(false)
  const [showOpen,    setShowOpen]    = useState(false)
  const [confirmed,   setConfirmed]   = useState(false)

  const handleConfirmPay = () => {
    setConfirmed(true)
    setTimeout(() => { onStatusChange(table.id, 'available'); onClose() }, 1200)
  }

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(3px)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
        <div style={{ background: '#fff', width: 380, height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 32px rgba(0,0,0,0.12)', overflow: 'hidden' }}>

          {/* Header */}
          <div style={{ background: '#1a1a1a', padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <MdTableRestaurant size={22} color="#1D9E75" />
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>Table {table.number}</div>
                <div style={{ fontSize: 11, color: '#888' }}>{table.floor} · {table.seats} seats</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {/* Delete table (only available tables) */}
              {table.status === 'available' && (
                <button onClick={() => { if (window.confirm(`Delete Table ${table.number}?`)) { onDelete(table.id); onClose() } }}
                  style={{ background: 'none', border: '1px solid #555', borderRadius: 7, cursor: 'pointer', color: '#e55', padding: '5px 8px', display: 'flex', alignItems: 'center' }}>
                  <FiTrash2 size={14} />
                </button>
              )}
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex' }}><FiX size={20} /></button>
            </div>
          </div>

          {/* Status bar */}
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #f0f0ec', flexShrink: 0 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 20, padding: '5px 12px', marginBottom: 10 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: cfg.text }}>{cfg.label}</span>
            </div>
            {(table.status === 'occupied' || table.status === 'pay') && (
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <FiUsers size={12} color="#aaa" />
                  <span style={{ fontSize: 13, color: '#555' }}>{table.guests} guests</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <FiClock size={12} color="#aaa" />
                  <span style={{ fontSize: 13, color: '#555' }}>{elapsed(table.openedAt)}</span>
                </div>
                {table.waiter && <div style={{ fontSize: 13, color: '#555' }}>Waiter: <strong>{table.waiter}</strong></div>}
              </div>
            )}
            {table.status === 'reserved' && (
              <div style={{ fontSize: 13, color: '#185FA5' }}>
                Reserved for <strong>{table.reservedFor}</strong> at {table.reservedAt}
              </div>
            )}
            {table.status === 'available' && (
              <div style={{ fontSize: 13, color: '#aaa' }}>This table is free and ready</div>
            )}
          </div>

          {/* Order details */}
          {table.order && (
            <div style={{ padding: '16px 20px', flex: 1, overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>Order {table.order.id}</span>
                <span style={{ fontSize: 11, background: (ORDER_STATUS[table.order.status]?.color || '#888') + '1a', color: ORDER_STATUS[table.order.status]?.color, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>
                  {ORDER_STATUS[table.order.status]?.label}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                {table.order.items.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 7, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={14} color={item.color} />
                      </div>
                      <span style={{ flex: 1, fontSize: 13, color: '#1a1a1a' }}>{item.name}</span>
                      <span style={{ fontSize: 12, color: '#aaa' }}>×{item.qty}</span>
                    </div>
                  )
                })}
              </div>
              <div style={{ background: '#f5f5f0', borderRadius: 10, padding: '12px 14px' }}>
                {[['Subtotal', fmt(table.order.subtotal)], ['VAT (16%)', fmt(table.order.vat)]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', marginBottom: 4 }}>
                    <span>{l}</span><span>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, color: '#085041', borderTop: '1px solid #e0e0d8', paddingTop: 8 }}>
                  <span>Total</span><span>{fmt(table.order.total)}</span>
                </div>
              </div>
            </div>
          )}

          {!table.order && <div style={{ flex: 1 }} />}

          {/* Actions */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid #f0f0ec', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
            {confirmed && (
              <div style={{ textAlign: 'center', padding: '10px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#1D9E75', fontWeight: 700 }}>
                <FiCheckCircle size={18} /> Payment confirmed! Closing table…
              </div>
            )}

            {!confirmed && (table.status === 'occupied' || table.status === 'pay') && !payMethod && (
              <>
                <div style={{ fontSize: 12, color: '#888', marginBottom: 2 }}>Collect payment</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  {[
                    { key: 'mpesa', Icon: IoPhonePortraitOutline, label: 'M-Pesa', bg: '#1D9E75', fg: '#fff' },
                    { key: 'cash',  Icon: BsCashCoin,              label: 'Cash',   bg: '#fff',    fg: '#1a1a1a' },
                    { key: 'card',  Icon: BsCreditCard2Back,        label: 'Card',   bg: '#fff',    fg: '#1a1a1a' },
                  ].map(m => (
                    <button key={m.key} onClick={() => setPayMethod(m.key)}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, padding: '10px 0', borderRadius: 8, border: `1px solid ${m.bg === '#fff' ? '#e0e0d8' : m.bg}`, background: m.bg, cursor: 'pointer', fontFamily: 'inherit' }}>
                      <m.Icon size={18} color={m.fg} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: m.fg }}>{m.label}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => onStatusChange(table.id, 'pay')}
                  style={{ ...PRI_BTN, background: '#BA7517', width: '100%', justifyContent: 'center' }}>
                  Mark as "Ready to Pay"
                </button>
              </>
            )}

            {!confirmed && payMethod && (
              <div style={{ textAlign: 'center', padding: '4px 0' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#085041', marginBottom: 4 }}>
                  {payMethod === 'mpesa' ? '📱 STK push sent to customer' : `${payMethod.charAt(0).toUpperCase() + payMethod.slice(1)} — collect payment`}
                </div>
                <div style={{ fontSize: 12, color: '#aaa', marginBottom: 14 }}>Confirm once the customer pays</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setPayMethod(null)} style={SEC_BTN}>← Back</button>
                  <button onClick={handleConfirmPay} style={{ ...PRI_BTN, flex: 2, background: '#1D9E75', justifyContent: 'center' }}>
                    <FiCheckCircle size={14} /> Confirm & Close
                  </button>
                </div>
              </div>
            )}

            {table.status === 'available' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button onClick={() => setShowOpen(true)} style={{ ...PRI_BTN, width: '100%', justifyContent: 'center' }}>
                  <FiPlus size={14} /> Open Table / Seat Guests
                </button>
                <button onClick={() => setShowReserve(true)} style={{ ...SEC_BTN, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <FiEdit2 size={13} /> Make a Reservation
                </button>
              </div>
            )}

            {table.status === 'reserved' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { onStatusChange(table.id, 'available'); onClose() }} style={SEC_BTN}>Cancel Reservation</button>
                <button onClick={() => setShowOpen(true)} style={{ ...PRI_BTN, flex: 2, background: '#185FA5', justifyContent: 'center' }}>
                  Check In Guest
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showReserve && <ReserveModal table={table} onClose={() => setShowReserve(false)} onReserve={(id, name, time) => { onReserve(id, name, time) }} />}
      {showOpen    && <OpenTableModal table={table} onClose={() => setShowOpen(false)} onOpen={(id, guests, waiter) => onStatusChange(id, 'occupied', guests, waiter)} />}
    </>
  )
}

// ── Table Card ────────────────────────────────────────────────────────────────
function TableCard({ table, onClick }) {
  const cfg = STATUS_CONFIG[table.status]
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 60000)
    return () => clearInterval(id)
  }, [])

  return (
    <button onClick={onClick}
      style={{ background: cfg.bg, border: `2px solid ${cfg.border}`, borderRadius: 14, padding: '16px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', fontFamily: 'inherit', textAlign: 'center' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.08)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
    >
      <MdTableRestaurant size={26} color={cfg.dot} />
      <div>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.3px' }}>{table.number}</div>
        <div style={{ fontSize: 10, color: '#aaa' }}>{table.seats} seats</div>
      </div>
      <div style={{ fontSize: 10, fontWeight: 700, color: cfg.text, background: '#fff', borderRadius: 20, padding: '2px 8px', border: `1px solid ${cfg.border}` }}>
        {cfg.label}
      </div>
      {table.status === 'occupied' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: '#aaa' }}>
          <FiUsers size={10} />
          {table.guests}g · {elapsed(table.openedAt)}
        </div>
      )}
      {table.status === 'pay' && (
        <div style={{ fontSize: 11, color: '#BA7517', fontWeight: 700 }}>{fmt(table.order?.total)}</div>
      )}
      {table.status === 'reserved' && (
        <div style={{ fontSize: 10, color: '#185FA5' }}>{table.reservedFor} · {table.reservedAt}</div>
      )}
    </button>
  )
}

// ── List Row ──────────────────────────────────────────────────────────────────
function TableRow({ table, onClick }) {
  const cfg = STATUS_CONFIG[table.status]
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#fff', borderRadius: 10, border: '1px solid #f0f0ec', cursor: 'pointer', transition: 'box-shadow 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
      <MdTableRestaurant size={20} color={cfg.dot} />
      <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1a1a', minWidth: 36 }}>{table.number}</div>
      <div style={{ fontSize: 12, color: '#aaa', minWidth: 80 }}>{table.floor}</div>
      <div style={{ fontSize: 12, color: '#aaa', minWidth: 60 }}>{table.seats} seats</div>
      <div style={{ flex: 1 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: cfg.text, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 12, padding: '2px 9px' }}>
          {cfg.label}
        </span>
      </div>
      {table.waiter && <div style={{ fontSize: 12, color: '#555' }}>{table.waiter}</div>}
      {(table.status === 'occupied' || table.status === 'pay') && table.openedAt && (
        <div style={{ fontSize: 11, color: '#aaa' }}>{elapsed(table.openedAt)}</div>
      )}
      {table.status === 'pay' && table.order && <div style={{ fontSize: 12, fontWeight: 700, color: '#BA7517' }}>{fmt(table.order.total)}</div>}
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
const Tables = () => {
  const [tables,      setTables]     = useState(INITIAL_TABLES)
  const [activeFloor, setFloor]      = useState('All')
  const [selected,    setSelected]   = useState(null)
  const [showAddTable, setShowAdd]   = useState(false)
  const [viewMode,    setViewMode]   = useState('grid') // 'grid' | 'list'

  const floors  = ['All', ...FLOORS]
  const visible = activeFloor === 'All' ? tables : tables.filter(t => t.floor === activeFloor)

  const counts = {
    available: tables.filter(t => t.status === 'available').length,
    occupied:  tables.filter(t => t.status === 'occupied').length,
    pay:       tables.filter(t => t.status === 'pay').length,
    reserved:  tables.filter(t => t.status === 'reserved').length,
  }

  const handleStatusChange = (id, newStatus, guests, waiter) => {
    setTables(prev => prev.map(t => {
      if (t.id !== id) return t
      return {
        ...t,
        status:   newStatus,
        guests:   guests ?? t.guests,
        waiter:   waiter ?? t.waiter,
        order:    newStatus === 'available' ? null : t.order,
        openedAt: newStatus === 'occupied' ? Date.now() : t.openedAt,
      }
    }))
  }

  const handleReserve = (id, name, time) => {
    setTables(prev => prev.map(t => t.id === id ? { ...t, status: 'reserved', reservedFor: name, reservedAt: time } : t))
  }

  const handleDeleteTable = (id) => {
    setTables(prev => prev.filter(t => t.id !== id))
  }

  const handleAddTable = (newTable) => {
    setTables(prev => [...prev, newTable])
  }

  // Reopen selected table when tables state updates
  useEffect(() => {
    if (selected) {
      const updated = tables.find(t => t.id === selected.id)
      if (updated) setSelected(updated)
    }
  }, [tables])

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: "'DM Sans','Helvetica Neue',sans-serif" }}>

      {/* Top bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e8e8e3', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#111', letterSpacing: '-0.3px' }}>Table Management</div>
          <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>{tables.length} tables · {counts.occupied + counts.pay} occupied</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* View toggle */}
          <div style={{ display: 'flex', background: '#f5f5f0', border: '1px solid #e0e0d8', borderRadius: 8, padding: 3 }}>
            {[{ k: 'grid', Icon: FiGrid }, { k: 'list', Icon: FiList }].map(({ k, Icon }) => (
              <button key={k} onClick={() => setViewMode(k)} style={{ padding: '5px 9px', borderRadius: 6, border: 'none', background: viewMode === k ? '#fff' : 'transparent', color: viewMode === k ? '#111' : '#aaa', cursor: 'pointer', display: 'flex', alignItems: 'center', boxShadow: viewMode === k ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
                <Icon size={14} />
              </button>
            ))}
          </div>
          <button onClick={() => setShowAdd(true)} style={PRI_BTN}>
            <FiPlus size={14} /> Add table
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, padding: '16px 24px 0' }}>
        {Object.entries(STATUS_CONFIG).map(([k, cfg]) => (
          <div key={k} style={{ background: '#fff', border: '1px solid #e8e8e3', borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
            onClick={() => { /* filter */ }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#111', letterSpacing: '-0.8px' }}>{counts[k]}</div>
              <div style={{ fontSize: 11, color: '#aaa' }}>{cfg.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Floor tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '16px 24px 0', flexWrap: 'wrap' }}>
        {floors.map(f => (
          <button key={f} onClick={() => setFloor(f)}
            style={{ padding: '6px 16px', borderRadius: 20, border: '1px solid #e0e0d8', background: activeFloor === f ? '#1D9E75' : '#fff', color: activeFloor === f ? '#fff' : '#888', fontSize: 13, fontWeight: activeFloor === f ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
            {f} <span style={{ fontSize: 11, opacity: 0.7 }}>({(f === 'All' ? tables : tables.filter(t => t.floor === f)).length})</span>
          </button>
        ))}
      </div>

      {/* Tables */}
      {viewMode === 'grid' ? (
        (activeFloor === 'All' ? FLOORS : [activeFloor]).map(floor => {
          const ft = visible.filter(t => t.floor === floor)
          if (ft.length === 0) return null
          return (
            <div key={floor} style={{ padding: '20px 24px 0' }}>
              <div style={{ fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600, marginBottom: 12 }}>{floor}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
                {ft.map(t => <TableCard key={t.id} table={t} onClick={() => setSelected(t)} />)}
              </div>
            </div>
          )
        })
      ) : (
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {visible.map(t => <TableRow key={t.id} table={t} onClick={() => setSelected(t)} />)}
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', gap: 20, padding: '20px 24px', flexWrap: 'wrap' }}>
        {Object.entries(STATUS_CONFIG).map(([k, cfg]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot }} />
            <span style={{ fontSize: 12, color: '#888' }}>{cfg.label}</span>
          </div>
        ))}
        <span style={{ fontSize: 12, color: '#bbb', marginLeft: 'auto' }}>Click any table to manage</span>
      </div>

      {/* Modals */}
      {selected  && <TableDrawer table={selected} onClose={() => setSelected(null)} onStatusChange={handleStatusChange} onDelete={handleDeleteTable} onReserve={handleReserve} />}
      {showAddTable && <AddTableModal tables={tables} onClose={() => setShowAdd(false)} onAdd={handleAddTable} />}
    </div>
  )
}

// ── Shared button styles ──────────────────────────────────────────────────────
const PRI_BTN = { display: 'flex', alignItems: 'center', gap: 6, background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }
const SEC_BTN = { flex: 1, padding: '9px 14px', borderRadius: 8, border: '1.5px solid #e0e0d8', background: '#fff', color: '#555', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }

// ── Modal primitives ──────────────────────────────────────────────────────────
const OVL = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 }
const MOD = { background: '#fff', borderRadius: 16, padding: 24, width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }
const MH  = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }
const MT  = { fontSize: 16, fontWeight: 700, color: '#111' }
const CLB = { background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 2, display: 'flex' }
const LBL = { display: 'block', fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 6, letterSpacing: '0.2px' }

export default Tables