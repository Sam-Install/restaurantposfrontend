import React, { useState, useEffect, useRef } from 'react'
import { FiSearch, FiX, FiPlus, FiMinus, FiTrash2, FiAlertCircle, FiShoppingCart, FiChevronUp, FiChevronDown } from 'react-icons/fi'
import { MdOutlineQrCodeScanner } from 'react-icons/md'
import { BsCashCoin, BsCreditCard2Back } from 'react-icons/bs'
import { IoPhonePortraitOutline, IoSendOutline } from 'react-icons/io5'
import { RiCameraLine } from 'react-icons/ri'
import { useApp } from '../context/AppContext'

// ── Data ─────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Starters', 'Mains', 'Drinks', 'Desserts']

const MENU_ITEMS = [
  { id: 1,  name: 'Samosa × 3',     sku: 'STR001', price: 45,  category: 'Starters', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200&h=200&fit=crop', available: true  },
  { id: 2,  name: 'Bhajia',         sku: 'STR002', price: 60,  category: 'Starters', image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=200&h=200&fit=crop', available: true  },
  { id: 3,  name: 'Soup ya Kuku',   sku: 'STR003', price: 80,  category: 'Starters', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=200&h=200&fit=crop', available: true  },
  { id: 4,  name: 'Nyama Choma',    sku: 'MAN001', price: 150, category: 'Mains',    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=200&h=200&fit=crop', available: true  },
  { id: 5,  name: 'Tilapia Fry',    sku: 'MAN002', price: 120, category: 'Mains',    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=200&h=200&fit=crop', available: true  },
  { id: 6,  name: 'Pilau Large',    sku: 'MAN003', price: 100, category: 'Mains',    image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=200&h=200&fit=crop', available: true  },
  { id: 7,  name: 'Chips Masala',   sku: 'MAN004', price: 60,  category: 'Mains',    image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=200&h=200&fit=crop', available: true  },
  { id: 8,  name: 'Ugali + Sukuma', sku: 'MAN005', price: 70,  category: 'Mains',    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&h=200&fit=crop', available: true  },
  { id: 9,  name: 'Biryani',        sku: 'MAN006', price: 130, category: 'Mains',    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&h=200&fit=crop', available: true  },
  { id: 10, name: 'Tusker Beer',    sku: 'DRK001', price: 60,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=200&h=200&fit=crop', available: true  },
  { id: 11, name: 'Fresh Juice',    sku: 'DRK002', price: 80,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=200&h=200&fit=crop', available: true  },
  { id: 12, name: 'Chai Maziwa',    sku: 'DRK003', price: 30,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=200&h=200&fit=crop', available: true  },
  { id: 13, name: 'Soda',           sku: 'DRK004', price: 50,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1543253687-c931c8e01820?w=200&h=200&fit=crop', available: true  },
  { id: 14, name: 'Water 500ml',    sku: 'DRK005', price: 40,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=200&h=200&fit=crop', available: true  },
  { id: 15, name: 'Mandazi × 3',    sku: 'DST001', price: 40,  category: 'Desserts', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop', available: true  },
  { id: 16, name: 'Fruit Salad',    sku: 'DST002', price: 90,  category: 'Desserts', image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=200&h=200&fit=crop', available: true  },
]

const VAT_RATE = 0.16
const fmt = (n) => `KES ${Number(n).toLocaleString('en-KE', { minimumFractionDigits: 0 })}`

function useBreakpoint() {
  const [width, setWidth] = useState(window.innerWidth)
  useEffect(() => {
    const h = () => setWidth(window.innerWidth)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return { isMobile: width < 640, isTablet: width >= 640 && width < 1024, isDesktop: width >= 1024 }
}

// ── Scanner Modal ─────────────────────────────────────────────
function ScannerModal({ onDetected, onClose }) {
  const [manualSKU, setManualSKU] = useState('')
  const inputRef = useRef(null)
  useEffect(() => { inputRef.current?.focus() }, [])
  const handleManual = () => {
    const item = MENU_ITEMS.find(i => i.sku.toLowerCase() === manualSKU.trim().toLowerCase())
    if (item) { onDetected(item); onClose() }
    else alert(`SKU "${manualSKU}" not found`)
  }
  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MdOutlineQrCodeScanner size={20} color="#1D9E75" />
            <span style={modalTitle}>Barcode / QR scanner</span>
          </div>
          <button onClick={onClose} style={closeBtn}><FiX size={18} /></button>
        </div>
        <div style={{ background: '#ffff', borderRadius: 12, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative', overflow: 'hidden' }}>
          <div style={{ border: '2px solid #1D9E75', width: 150, height: 100, borderRadius: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, zIndex: 1 }}>
            <RiCameraLine size={28} color="#1D9E75" />
            <span style={{ color: '#1D9E75', fontSize: 11 }}>Camera feed</span>
          </div>
        </div>
        <div style={{ color: '#bbb', fontSize: 12, textAlign: 'center', marginBottom: 14 }}>— or enter SKU manually —</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input ref={inputRef} value={manualSKU} onChange={e => setManualSKU(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleManual()} placeholder="e.g. MAN001" style={textInput} />
          <button onClick={handleManual} style={primaryBtn}><FiSearch size={14} /> Look up</button>
        </div>
      </div>
    </div>
  )
}

// ── Payment Modal ─────────────────────────────────────────────
function PaymentModal({ total, onClose, onConfirm }) {
  const [method, setMethod] = useState(null)
  const [phone,  setPhone]  = useState('')
  const [cash,   setCash]   = useState('')
  const [sent,   setSent]   = useState(false)
  const change = cash ? Math.max(0, parseFloat(cash) - total) : 0

  const methods = [
    { key: 'mpesa', label: 'M-Pesa STK', Icon: IoPhonePortraitOutline, accent: true  },
    { key: 'cash',  label: 'Cash',        Icon: BsCashCoin,             accent: false },
    { key: 'card',  label: 'Card',         Icon: BsCreditCard2Back,      accent: false },
  ]

  return (
    <div style={overlay}>
      <div style={{ ...modal, maxWidth: 380 }}>
        <div style={modalHeader}>
          <span style={modalTitle}>Payment</span>
          <button onClick={onClose} style={closeBtn}><FiX size={18} /></button>
        </div>
        <div style={{ background: '#f0faf5', border: '1.5px solid #9FE1CB', borderRadius: 12, padding: '14px 18px', marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: '#0F6E56', marginBottom: 4 }}>Amount due</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#085041', letterSpacing: '-1px' }}>{fmt(total)}</div>
        </div>

        {!method && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {methods.map(({ key, label, Icon, accent }) => (
              <button key={key} onClick={() => setMethod(key)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 0', borderRadius: 10, border: `1.5px solid ${accent ? '#1D9E75' : '#e0e0d8'}`, background: accent ? '#1D9E75' : '#fafaf8', cursor: 'pointer', fontFamily: 'inherit' }}>
                <Icon size={22} color={accent ? '#fff' : '#555'} />
                <span style={{ fontSize: 12, fontWeight: 600, color: accent ? '#fff' : '#1a1a1a' }}>{label}</span>
              </button>
            ))}
          </div>
        )}

        {method === 'mpesa' && !sent && (
          <div>
            <div style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Customer's M-Pesa number</div>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" style={{ ...textInput, marginBottom: 12 }} />
            <button onClick={() => setSent(true)} style={{ ...primaryBtn, width: '100%', padding: 12, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#1D9E75' }}>
              <IoSendOutline size={16} /> Send STK Push
            </button>
          </div>
        )}
        {method === 'mpesa' && sent && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <IoPhonePortraitOutline size={48} color="#1D9E75" />
            <div style={{ fontSize: 14, fontWeight: 700, color: '#085041', margin: '12px 0 6px' }}>STK push sent!</div>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>Waiting for customer to confirm on {phone}…</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => onConfirm('mpesa')} style={{ ...primaryBtn, flex: 1, background: '#1D9E75', padding: 10, justifyContent: 'center' }}>Confirm Paid</button>
              <button onClick={() => { setMethod(null); setSent(false) }} style={{ ...outlineBtn, flex: 1 }}>Cancel</button>
            </div>
          </div>
        )}
        {method === 'cash' && (
          <div>
            <div style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Cash tendered</div>
            <input type="number" value={cash} onChange={e => setCash(e.target.value)} placeholder="0" style={{ ...textInput, marginBottom: 8 }} />
            {cash && <div style={{ fontSize: 13, color: '#0F6E56', marginBottom: 12 }}>Change: {fmt(change)}</div>}
            <button onClick={() => onConfirm('cash')} style={{ ...primaryBtn, width: '100%', padding: 12, background: '#1D9E75', justifyContent: 'center' }}>
              <BsCashCoin size={16} /> Confirm Cash
            </button>
          </div>
        )}
        {method === 'card' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <BsCreditCard2Back size={48} color="#378ADD" />
            <div style={{ fontSize: 13, color: '#555', margin: '12px 0 16px' }}>Present card to terminal</div>
            <button onClick={() => onConfirm('card')} style={{ ...primaryBtn, width: '100%', padding: 12, background: '#185FA5', justifyContent: 'center' }}>
              <BsCreditCard2Back size={16} /> Confirm Card Payment
            </button>
          </div>
        )}
        {method && (
          <button onClick={() => { setMethod(null); setSent(false) }} style={{ ...outlineBtn, width: '100%', marginTop: 10 }}>← Back</button>
        )}
      </div>
    </div>
  )
}

// ── Menu Card ─────────────────────────────────────────────────
function MenuCard({ item, inOrder, onAdd, compact }) {
  const [imgError, setImgError] = useState(false)
  return (
    <button
      onClick={() => onAdd(item)}
      disabled={!item.available}
      style={{
        background: inOrder ? '#f0faf5' : '#fff',
        border: `1.5px solid ${inOrder ? '#1D9E75' : '#e8e8e3'}`,
        borderRadius: 12, padding: compact ? '8px 8px 10px' : '10px 10px 12px',
        cursor: item.available ? 'pointer' : 'not-allowed',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        transition: 'all 0.15s', position: 'relative',
        opacity: item.available ? 1 : 0.45,
        boxShadow: inOrder ? '0 0 0 3px rgba(29,158,117,0.12)' : 'none',
        fontFamily: 'inherit',
      }}
    >
      {inOrder && (
        <div style={{ position: 'absolute', top: 6, right: 6, background: '#1D9E75', color: '#fff', borderRadius: '50%', width: 20, height: 20, fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
          {inOrder.qty}
        </div>
      )}
      <div style={{ width: '100%', aspectRatio: '1', borderRadius: 8, overflow: 'hidden', marginBottom: 6, background: '#f0f0ec', flexShrink: 0 }}>
        {!imgError
          ? <img src={item.image} alt={item.name} onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: item.available ? 'none' : 'grayscale(100%)' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🍽️</div>
        }
      </div>
      <span style={{ fontSize: compact ? 11 : 12, fontWeight: 600, color: '#1a1a1a', lineHeight: 1.3, textAlign: 'center', width: '100%' }}>{item.name}</span>
      <span style={{ fontSize: compact ? 11 : 12, color: '#1D9E75', fontWeight: 700, marginTop: 3 }}>{fmt(item.price)}</span>
      {!item.available && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 3 }}>
          <FiAlertCircle size={10} color="#cc4444" />
          <span style={{ fontSize: 10, color: '#cc4444' }}>Unavailable</span>
        </div>
      )}
    </button>
  )
}

// ── Order Item Row ────────────────────────────────────────────
function OrderItemRow({ item, onChangeQty }) {
  const [imgError, setImgError] = useState(false)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px', borderRadius: 8 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, overflow: 'hidden', background: '#f0f0ec', flexShrink: 0 }}>
        {!imgError
          ? <img src={item.image} alt={item.name} onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🍽️</div>
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
        <div style={{ fontSize: 11, color: '#aaa' }}>{fmt(item.price)} each</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f5f5f0', borderRadius: 8, padding: '4px 6px' }}>
        <button onClick={() => onChangeQty(item.id, -1)} style={qtyBtn}><FiMinus size={11} /></button>
        <span style={{ fontSize: 13, fontWeight: 700, minWidth: 18, textAlign: 'center', color: '#1a1a1a' }}>{item.qty}</span>
        <button onClick={() => onChangeQty(item.id, +1)} style={qtyBtn}><FiPlus size={11} /></button>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a1a', minWidth: 68, textAlign: 'right' }}>{fmt(item.price * item.qty)}</div>
    </div>
  )
}

// ── Mobile Bottom Sheet ───────────────────────────────────────
function MobileOrderSheet({ orderItems, onChangeQty, clearOrder, note, setNote, total, subtotal, vat, hasItems, onPay }) {
  const [expanded, setExpanded] = useState(false)
  const itemCount = orderItems.reduce((s, i) => s + i.qty, 0)

  return (
    <>
      {expanded && <div onClick={() => setExpanded(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 90 }} />}
      <div style={{ position: 'fixed', bottom: 60, left: 0, right: 0, background: '#fff', borderRadius: expanded ? '20px 20px 0 0' : '16px 16px 0 0', boxShadow: '0 -8px 32px rgba(0,0,0,0.12)', zIndex: 100, transition: 'all 0.35s cubic-bezier(.32,.72,0,1)', maxHeight: expanded ? '88vh' : '64px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <button onClick={() => setExpanded(e => !e)} style={{ padding: '14px 20px 10px', display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', flexShrink: 0, fontFamily: 'inherit' }}>
          <div style={{ background: '#1D9E75', borderRadius: 10, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiShoppingCart size={15} color="#fff" />
            {itemCount > 0 && <span style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{itemCount}</span>}
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1a1a1a' }}>{hasItems ? `${orderItems.length} item${orderItems.length > 1 ? 's' : ''}` : 'Tap items to add'}</span>
          </div>
          {hasItems && <span style={{ fontSize: 16, fontWeight: 800, color: '#085041' }}>{fmt(total)}</span>}
          <div style={{ color: '#aaa' }}>{expanded ? <FiChevronDown size={18} /> : <FiChevronUp size={18} />}</div>
        </button>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingTop: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Current order</span>
            {hasItems && (
              <button onClick={clearOrder} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#e55', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                <FiTrash2 size={12} /> Clear
              </button>
            )}
          </div>

          {!hasItems ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: '#ddd', padding: '32px 0' }}>
              <FiShoppingCart size={42} color="#e8e8e3" />
              <span style={{ fontSize: 13, color: '#ccc' }}>No items added yet</span>
            </div>
          ) : (
            orderItems.map(item => <OrderItemRow key={item.id} item={item} onChangeQty={onChangeQty} />)
          )}

          {hasItems && (
            <>
              <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Order notes — allergies, special requests…" rows={2} style={{ ...noteBox, margin: '8px 0' }} />
              <div style={{ ...totals, marginBottom: 8 }}>
                <div style={totRow}><span style={{ color: '#888', fontSize: 13 }}>Subtotal</span><span style={{ fontSize: 13 }}>{fmt(subtotal)}</span></div>
                <div style={totRow}><span style={{ color: '#888', fontSize: 13 }}>VAT (16%)</span><span style={{ fontSize: 13 }}>{fmt(vat)}</span></div>
                <div style={{ ...totRow, borderTop: '1.5px solid #1D9E75', paddingTop: 10, marginTop: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
                  <span style={{ fontWeight: 800, fontSize: 20, color: '#085041' }}>{fmt(total)}</span>
                </div>
              </div>
              <button onClick={onPay} style={{ ...mpesaBtn, marginBottom: 20 }}>
                <FiShoppingCart size={16} /> Pay &amp; Send to Kitchen
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}

// ── Main POS ──────────────────────────────────────────────────
export const POS = () => {
  const { sendToKitchen, showToast } = useApp()
  const { isMobile, isTablet, isDesktop } = useBreakpoint()

  const [category,    setCategory]    = useState('All')
  const [search,      setSearch]      = useState('')
  const [orderItems,  setOrderItems]  = useState([])
  const [showScanner, setShowScanner] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [note,        setNote]        = useState('')

  // Hardware barcode scanner support
  useEffect(() => {
    let buffer = '', timer = null
    const handler = (e) => {
      if (e.key === 'Enter') {
        const item = MENU_ITEMS.find(i => i.sku.toLowerCase() === buffer.toLowerCase())
        if (item) addItem(item)
        buffer = ''
      } else {
        buffer += e.key
        clearTimeout(timer)
        timer = setTimeout(() => { buffer = '' }, 500)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const filtered = MENU_ITEMS.filter(item => {
    const matchCat = category === 'All' || item.category === category
    const matchS   = item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchS
  })

  const addItem = (item) => {
    if (!item.available) return
    setOrderItems(prev => {
      const ex = prev.find(i => i.id === item.id)
      if (ex) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...item, qty: 1 }]
    })
  }

  const changeQty   = (id, delta) => setOrderItems(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0))
  const clearOrder  = () => { setOrderItems([]); setNote('') }

  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0)
  const vat      = Math.round(subtotal * VAT_RATE)
  const total    = subtotal + vat
  const hasItems = orderItems.length > 0
  const itemCount = orderItems.reduce((s, i) => s + i.qty, 0)

  // ── Called when cashier confirms payment ──────────────────
  const handleConfirmPayment = (method) => {
    const id = sendToKitchen(orderItems, method, note, subtotal, vat, total)
    setShowPayment(false)
    clearOrder()
    showToast(`Order ${id} sent to kitchen!`, { label: 'View Kitchen', path: '/kitchen' })
  }

  const gridCols = isMobile ? 'repeat(3, 1fr)' : 'repeat(auto-fill, minmax(130px, 1fr))'

  return (
    <div style={{ ...page, paddingBottom: isMobile ? 130 : 0 }}>
      {/* Top bar */}
      <div style={{ ...topBar, padding: isMobile ? '10px 12px' : '10px 20px', gap: isMobile ? 8 : 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f5f5f0', border: '1px solid #e0e0d8', borderRadius: 8, padding: '6px 12px', flex: 1, maxWidth: 300 }}>
            <FiSearch size={14} color="#aaa" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={isMobile ? 'Search…' : 'Search menu or SKU…'} style={searchInput} />
            {search && <button onClick={() => setSearch('')} style={clearSearch}><FiX size={13} /></button>}
          </div>
          <button onClick={() => setShowScanner(true)} style={iconBtn} title="Barcode scanner">
            <MdOutlineQrCodeScanner size={20} color="#555" />
          </button>
        </div>
        <div style={{ fontSize: 13, color: '#888', marginLeft: 'auto' }}>
          {new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {/* Body */}
      <div style={{ ...layout, gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 340px' }}>
        {/* Menu grid */}
        <div style={{ ...menuSection, padding: isMobile ? '12px' : '16px 20px' }}>
          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', paddingBottom: 4, flexShrink: 0 }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} style={{ ...catTab, ...(category === cat ? catTabActive : {}), flexShrink: 0, fontSize: isMobile ? 12 : 13 }}>
                {cat}
              </button>
            ))}
          </div>
          <div style={{ ...menuGrid, gridTemplateColumns: gridCols, gap: isMobile ? 8 : 10 }}>
            {filtered.length === 0 && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px 0', color: '#ccc', fontSize: 13 }}>No items found</div>}
            {filtered.map(item => (
              <MenuCard key={item.id} item={item} inOrder={orderItems.find(i => i.id === item.id)} onAdd={addItem} compact={isMobile} />
            ))}
          </div>
        </div>

        {/* Desktop order panel */}
        {isDesktop && (
          <div style={orderPanel}>
            <div style={panelHeader}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1a1a' }}>
                Current order
                {hasItems && <span style={{ marginLeft: 8, fontSize: 12, color: '#1D9E75' }}>({itemCount} items)</span>}
              </span>
              {hasItems && (
                <button onClick={clearOrder} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#e55', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  <FiTrash2 size={12} /> Clear
                </button>
              )}
            </div>
            <div style={orderList}>
              {!hasItems
                ? <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <FiShoppingCart size={42} color="#e8e8e3" />
                    <span style={{ fontSize: 13, color: '#ccc' }}>Tap items to add</span>
                  </div>
                : orderItems.map(item => <OrderItemRow key={item.id} item={item} onChangeQty={changeQty} />)
              }
            </div>
            {hasItems && <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Order notes — allergies, special requests…" rows={2} style={noteBox} />}
            <div style={totals}>
              <div style={totRow}><span style={{ color: '#888', fontSize: 13 }}>Subtotal</span><span style={{ fontSize: 13 }}>{fmt(subtotal)}</span></div>
              <div style={totRow}><span style={{ color: '#888', fontSize: 13 }}>VAT (16%)</span><span style={{ fontSize: 13 }}>{fmt(vat)}</span></div>
              <div style={{ ...totRow, borderTop: '1.5px solid #1D9E75', paddingTop: 10, marginTop: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: 22, color: '#085041', letterSpacing: '-0.5px' }}>{fmt(total)}</span>
              </div>
            </div>
            <button
              onClick={() => hasItems && setShowPayment(true)}
              style={{ ...mpesaBtn, marginTop: 12, opacity: hasItems ? 1 : 0.45, cursor: hasItems ? 'pointer' : 'not-allowed' }}
            >
              <FiShoppingCart size={16} /> Pay &amp; Send to Kitchen
            </button>
          </div>
        )}

        {/* Tablet bottom bar */}
        {isTablet && hasItems && (
          <div style={{ background: '#fff', borderTop: '1px solid #e8e8e3', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: '#888', flex: 1 }}>{itemCount} items</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: '#085041' }}>{fmt(total)}</span>
            <button onClick={clearOrder} style={{ ...outlineBtn, display: 'flex', alignItems: 'center', gap: 4, color: '#e55' }}><FiTrash2 size={13} /> Clear</button>
            <button onClick={() => setShowPayment(true)} style={mpesaBtn}>Pay &amp; Send to Kitchen</button>
          </div>
        )}
      </div>

      {/* Mobile bottom sheet */}
      {isMobile && (
        <MobileOrderSheet
          orderItems={orderItems} onChangeQty={changeQty} clearOrder={clearOrder}
          note={note} setNote={setNote} total={total} subtotal={subtotal} vat={vat}
          hasItems={hasItems} onPay={() => setShowPayment(true)}
        />
      )}

      {showScanner && <ScannerModal onDetected={addItem} onClose={() => setShowScanner(false)} />}
      {showPayment  && <PaymentModal total={total} onClose={() => setShowPayment(false)} onConfirm={handleConfirmPayment} />}
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────
const page        = { height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f0', fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif", overflow: 'hidden' }
const topBar      = { display: 'flex', alignItems: 'center', background: '#fff', borderBottom: '1px solid #e8e8e3', flexShrink: 0 }
const searchInput = { border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: '#1a1a1a', flex: 1, minWidth: 0, fontFamily: 'inherit' }
const clearSearch = { background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0, display: 'flex' }
const iconBtn     = { background: '#f5f5f0', border: '1px solid #e0e0d8', borderRadius: 8, padding: '7px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 }
const layout      = { display: 'grid', flex: 1, overflow: 'hidden' }
const menuSection = { display: 'flex', flexDirection: 'column', overflow: 'hidden' }
const catTab      = { padding: '6px 14px', borderRadius: 20, border: '1px solid #e0e0d8', background: '#fff', color: '#888', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }
const catTabActive = { background: '#1D9E75', color: '#fff', borderColor: '#1D9E75', fontWeight: 700 }
const menuGrid    = { display: 'grid', overflowY: 'auto', alignContent: 'start', paddingBottom: 20, flex: 1 }
const orderPanel  = { background: '#fff', borderLeft: '1px solid #e8e8e3', display: 'flex', flexDirection: 'column', padding: 16, overflow: 'hidden' }
const panelHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }
const orderList   = { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 8 }
const qtyBtn      = { width: 22, height: 22, borderRadius: '50%', border: '1px solid #ddd', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontFamily: 'inherit' }
const noteBox     = { border: '1px solid #e0e0d8', borderRadius: 8, padding: '8px 10px', fontSize: 12, color: '#555', resize: 'none', outline: 'none', fontFamily: 'inherit', background: '#fafaf8', flexShrink: 0 }
const totals      = { flexShrink: 0, borderTop: '1px solid #f0f0ec', paddingTop: 12 }
const totRow      = { display: 'flex', justifyContent: 'space-between', padding: '3px 0' }
const mpesaBtn    = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 13, borderRadius: 10, border: 'none', background: '#1D9E75', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }
const primaryBtn  = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 16px', borderRadius: 8, border: 'none', background: '#1a1a1a', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }
const outlineBtn  = { padding: '9px 16px', borderRadius: 8, border: '1px solid #e0e0d8', background: '#fff', color: '#1a1a1a', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }
const overlay     = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }
const modal       = { background: '#fff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 460, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }
const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }
const modalTitle  = { fontSize: 16, fontWeight: 700, color: '#1a1a1a' }
const closeBtn    = { background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 4, display: 'flex' }
const textInput   = { width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box' }

export default POS