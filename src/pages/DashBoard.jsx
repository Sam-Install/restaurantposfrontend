import React, { useState, useEffect, useRef } from 'react'
import { FiTrendingUp, FiShoppingBag, FiAlertTriangle, FiDownload, FiPlus, FiArrowUpRight, FiArrowDownRight, FiChevronRight, FiX, FiUpload, FiCheck, FiEdit2, FiTrash2 } from 'react-icons/fi'
import { MdOutlineInventory2 } from 'react-icons/md'
import { IoPhonePortraitOutline } from 'react-icons/io5'
import { BsCashCoin, BsCreditCard2Back, BsBoxSeam } from 'react-icons/bs'
import { TbChartBar, TbChartLine, TbChefHat } from 'react-icons/tb'
import { LuPackageOpen, LuPackageCheck } from 'react-icons/lu'
import { RiFireLine } from 'react-icons/ri'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'

const fmt      = (n) => `KES ${Math.round(n).toLocaleString('en-KE')}`
const todayStr = new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const WEEK_DAYS    = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today']
const WEEK_REVENUE = [52000, 61000, 48000, 75000, 83000, 66000, 102500]
const WEEK_ORDERS  = [28, 34, 25, 41, 46, 39, 58]

const PAYMENT_METHODS = [
  { key: 'mpesa', label: 'M-Pesa STK', color: '#1D9E75', revenue: 48200, orders: 38, Icon: IoPhonePortraitOutline },
  { key: 'cash',  label: 'Cash',        color: '#BA7517', revenue: 31500, orders: 27, Icon: BsCashCoin             },
  { key: 'card',  label: 'Card',         color: '#185FA5', revenue: 22800, orders: 19, Icon: BsCreditCard2Back     },
]

const INITIAL_BEST_SELLERS = [
  { id: 1,  name: 'Nyama Choma',  sku: 'MAN001', qty: 62, category: 'Mains',    trend: '+8%',  up: true,  image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=80&h=80&fit=crop'  },
  { id: 2,  name: 'Pilau Large',  sku: 'MAN003', qty: 54, category: 'Mains',    trend: '+3%',  up: true,  image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=80&h=80&fit=crop' },
  { id: 3,  name: 'Tusker Beer',  sku: 'DRK001', qty: 49, category: 'Drinks',   trend: '+15%', up: true,  image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=80&h=80&fit=crop' },
  { id: 4,  name: 'Chips Masala', sku: 'MAN004', qty: 41, category: 'Mains',    trend: '-2%',  up: false, image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=80&h=80&fit=crop' },
  { id: 5,  name: 'Fresh Juice',  sku: 'DRK002', qty: 38, category: 'Drinks',   trend: '+6%',  up: true,  image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=80&h=80&fit=crop' },
  { id: 6,  name: 'Tilapia Fry',  sku: 'MAN002', qty: 31, category: 'Mains',    trend: '+1%',  up: true,  image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=80&h=80&fit=crop' },
  { id: 7,  name: 'Mandazi × 3', sku: 'DST001', qty: 28, category: 'Desserts', trend: '+4%',  up: true,  image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=80&h=80&fit=crop' },
]

const INITIAL_INVENTORY = [
  { id: 1, name: 'Tilapia Fry', stock: 0, unit: 'pieces',   status: 'out' },
  { id: 2, name: 'Biryani',     stock: 0, unit: 'portions', status: 'out' },
  { id: 3, name: 'Pilau Large', stock: 6, unit: 'portions', status: 'low' },
  { id: 4, name: 'Samosa × 3', stock: 3, unit: 'portions', status: 'low' },
]

const CATEGORIES = ['Starters', 'Mains', 'Drinks', 'Desserts', 'Specials']

function useBreakpoint() {
  const [width, setWidth] = useState(window.innerWidth)
  useEffect(() => { const h = () => setWidth(window.innerWidth); window.addEventListener('resize', h); return () => window.removeEventListener('resize', h) }, [])
  return { isMobile: width < 640, isTablet: width >= 640 && width < 1024 }
}

// ── Animated Counter ──────────────────────────────────────────
function AnimCounter({ value, prefix = '', duration = 1200 }) {
  const [display, setDisplay] = useState(0)
  const raf = useRef(null)
  useEffect(() => {
    const start = performance.now()
    const tick = (now) => {
      const p    = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(value * ease))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [value])
  return <>{prefix}{display.toLocaleString('en-KE')}</>
}

// ── Bar Chart ─────────────────────────────────────────────────
function BarChart({ data, labels, isRevenue }) {
  const max = Math.max(...data)
  const [hov, setHov] = useState(null)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110, paddingTop: 6 }}>
      {data.map((v, i) => {
        const pct     = Math.round((v / max) * 100)
        const isToday = i === data.length - 1
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, position: 'relative', cursor: 'default' }} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
            {hov === i && (
              <div style={{ position: 'absolute', bottom: 'calc(100% - 10px)', left: '50%', transform: 'translateX(-50%)', background: '#111', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 7px', borderRadius: 5, whiteSpace: 'nowrap', zIndex: 10 }}>
                {isRevenue ? fmt(v) : `${v} orders`}
              </div>
            )}
            <div style={{ width: '100%', height: `${pct}%`, minHeight: 4, background: isToday ? '#1D9E75' : hov === i ? '#9FE1CB' : '#e8f5f0', borderRadius: '5px 5px 0 0', transition: 'background 0.2s' }} />
            <span style={{ fontSize: 9, color: isToday ? '#1D9E75' : '#bbb', fontWeight: isToday ? 700 : 400 }}>{labels[i]}</span>
          </div>
        )
      })}
    </div>
  )
}

// ── KPI Card ──────────────────────────────────────────────────
function KpiCard({ label, value, sub, subColor, Icon, iconBg, accent }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e8e8e3', borderRadius: 16, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: '16px 16px 0 0' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.7px', fontWeight: 600 }}>{label}</span>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={17} color={accent} />
        </div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#111', letterSpacing: '-0.8px', lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, color: subColor || '#1D9E75', fontWeight: 500 }}>{sub}</div>
    </div>
  )
}

// ── Add Product Modal ─────────────────────────────────────────
function AddProductModal({ onClose, onAdd, editProduct }) {
  const [form, setForm]     = useState(editProduct || { name: '', category: 'Mains', price: '', quantity: '', description: '', sku: '', imageUrl: '', imagePreview: null })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)
  const fileRef = useRef(null)

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => set('imagePreview', ev.target.result)
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Product name is required'
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) errs.price = 'Valid price required'
    if (!form.quantity || isNaN(form.quantity) || Number(form.quantity) < 0) errs.quantity = 'Valid quantity required'
    return errs
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    const autoSku = form.sku || (form.category.substring(0, 3).toUpperCase() + String(Date.now()).slice(-3))
    onAdd({ id: editProduct?.id || Date.now(), name: form.name.trim(), category: form.category, price: Number(form.price), quantity: Number(form.quantity), description: form.description, sku: autoSku, image: form.imagePreview || form.imageUrl, available: Number(form.quantity) > 0, trend: '+0%', up: true, qty: 0 })
    setSuccess(true)
    setTimeout(() => onClose(), 1400)
  }

  const inputStyle = (err) => ({ width: '100%', padding: '10px 12px', borderRadius: 8, border: `1.5px solid ${err ? '#e55' : '#e0e0d8'}`, fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1a1a1a', background: '#fafaf8', boxSizing: 'border-box' })

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 32px 80px rgba(0,0,0,0.22)' }}>
        <div style={{ padding: '20px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0ec', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#111' }}>{editProduct ? 'Edit product' : 'Add new product'}</div>
          <button onClick={onClose} style={{ background: '#f5f5f0', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}><FiX size={16} /></button>
        </div>

        {success ? (
          <div style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#f0faf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiCheck size={28} color="#1D9E75" />
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#085041' }}>Product {editProduct ? 'updated' : 'added'}!</div>
          </div>
        ) : (
          <div style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Image upload */}
            <div>
              <label style={labelStyle}>Product image</label>
              <div onClick={() => !form.imagePreview && fileRef.current?.click()} style={{ border: `2px dashed ${form.imagePreview ? '#1D9E75' : '#ddd'}`, borderRadius: 12, background: form.imagePreview ? '#f0faf5' : '#fafaf8', height: form.imagePreview ? 'auto' : 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: form.imagePreview ? 'default' : 'pointer', overflow: 'hidden' }}>
                {form.imagePreview ? (
                  <div style={{ position: 'relative', width: '100%' }}>
                    <img src={form.imagePreview} alt="Preview" style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10 }} />
                    <button onClick={e => { e.stopPropagation(); set('imagePreview', null) }} style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><FiX size={13} /></button>
                  </div>
                ) : (
                  <>
                    <FiUpload size={20} color="#aaa" style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 13, color: '#555' }}>Click to upload image</div>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
              <div style={{ marginTop: 8 }}>
                <input value={form.imageUrl} onChange={e => { set('imageUrl', e.target.value); if (e.target.value) set('imagePreview', e.target.value) }} placeholder="or paste image URL…" style={inputStyle(null)} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Product name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Nyama Choma" style={inputStyle(errors.name)} />
                {errors.name && <div style={errStyle}>{errors.name}</div>}
              </div>
              <div>
                <label style={labelStyle}>SKU</label>
                <input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="Auto" style={inputStyle(null)} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Category *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} style={{ ...inputStyle(null), appearance: 'none', cursor: 'pointer' }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Price (KES) *</label>
                <input type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0" style={inputStyle(errors.price)} />
                {errors.price && <div style={errStyle}>{errors.price}</div>}
              </div>
              <div>
                <label style={labelStyle}>Stock quantity *</label>
                <input type="number" min="0" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="0" style={inputStyle(errors.quantity)} />
                {errors.quantity && <div style={errStyle}>{errors.quantity}</div>}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the dish…" rows={3} style={{ ...inputStyle(null), resize: 'vertical', minHeight: 70 }} />
            </div>

            <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
              <button onClick={onClose} style={{ flex: 1, padding: '12px 0', borderRadius: 10, border: '1.5px solid #e0e0d8', background: '#fff', color: '#555', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
              <button onClick={handleSubmit} style={{ flex: 2, padding: '12px 0', borderRadius: 10, border: 'none', background: '#1D9E75', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {editProduct ? 'Save changes' : 'Add product'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Restock Modal ─────────────────────────────────────────────
function RestockModal({ item, onClose, onRestock }) {
  const [qty, setQty] = useState('')
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 360, boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Restock: {item.name}</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' }}><FiX size={18} /></button>
        </div>
        <div style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>Current: <strong style={{ color: '#1a1a1a' }}>{item.stock} {item.unit}</strong></div>
        <label style={labelStyle}>Add quantity</label>
        <input type="number" min="1" value={qty} onChange={e => setQty(e.target.value)} placeholder="e.g. 20" style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 16 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 11, borderRadius: 8, border: '1.5px solid #e0e0d8', background: '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13 }}>Cancel</button>
          <button onClick={() => { if (qty && Number(qty) > 0) { onRestock(item.id, Number(qty)); onClose() } }} style={{ flex: 2, padding: 11, borderRadius: 8, border: 'none', background: '#1D9E75', color: '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700 }}>Confirm restock</button>
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────
const DashBoard = () => {
  const { kitchenTickets, orderHistory } = useApp()
  const navigate = useNavigate()
  const { isMobile, isTablet } = useBreakpoint()

  const [chartTab,        setChartTab]        = useState('revenue')
  const [showAddProduct,  setShowAddProduct]  = useState(false)
  const [editProduct,     setEditProduct]     = useState(null)
  const [products,        setProducts]        = useState(INITIAL_BEST_SELLERS)
  const [inventory,       setInventory]       = useState(INITIAL_INVENTORY)
  const [restockItem,     setRestockItem]     = useState(null)

  // Live stats from context
  const todayCompleted = orderHistory.filter(o => Date.now() - o.completedAt < 24 * 60 * 60 * 1000)
  const liveRevenue    = todayCompleted.reduce((s, o) => s + o.total, 0)
  const liveOrders     = todayCompleted.length
  const activeKitchen  = kitchenTickets.length
  const readyTickets   = kitchenTickets.filter(t => t.status === 'ready').length

  const totalRevenue = PAYMENT_METHODS.reduce((s, m) => s + m.revenue, 0) + liveRevenue
  const totalOrders  = PAYMENT_METHODS.reduce((s, m) => s + m.orders, 0) + liveOrders
  const avgOrder     = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0
  const lowStock     = inventory.length

  const col2 = isMobile ? '1fr' : '1fr 1fr'
  const col4 = isMobile ? '1fr 1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)'

  const handleAddProduct = (product) => {
    if (editProduct) setProducts(ps => ps.map(p => p.id === product.id ? product : p))
    else setProducts(ps => [product, ...ps])
    setEditProduct(null)
  }

  const handleRestock = (id, qty) => {
    setInventory(inv => inv.map(i => {
      if (i.id !== id) return i
      const newStock = i.stock + qty
      return { ...i, stock: newStock, status: newStock > 10 ? 'ok' : newStock > 0 ? 'low' : 'out' }
    }).filter(i => i.status !== 'ok'))
  }

  const handleExport = () => {
    const rows = [['Name', 'SKU', 'Category', 'Price', 'Stock'], ...products.map(p => [p.name, p.sku || '', p.category, p.price, p.quantity ?? ''])]
    const csv  = rows.map(r => r.join(',')).join('\n')
    const a    = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'products.csv'; a.click()
  }

  return (
    <div style={{ minHeight: '100%', background: '#f5f5f0', fontFamily: "'DM Sans','Helvetica Neue',sans-serif", overflowY: 'auto' }}>
      {/* Top bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e8e8e3', padding: isMobile ? '12px 14px' : '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: isMobile ? 16 : 18, fontWeight: 700, color: '#111', letterSpacing: '-0.3px' }}>Dashboard</div>
          {!isMobile && <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>{todayStr}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Live kitchen alert */}
          {activeKitchen > 0 && (
            <button onClick={() => navigate('/kitchen')} style={{ display: 'flex', alignItems: 'center', gap: 5, background: readyTickets > 0 ? '#f0faf5' : '#FAEEDA', color: readyTickets > 0 ? '#0F6E56' : '#633806', fontSize: 11, fontWeight: 700, padding: '5px 11px', borderRadius: 20, border: `1px solid ${readyTickets > 0 ? '#9FE1CB' : '#FAC775'}`, cursor: 'pointer', fontFamily: 'inherit' }}>
              <TbChefHat size={12} />
              {readyTickets > 0 ? `${readyTickets} ready to serve` : `${activeKitchen} in kitchen`}
            </button>
          )}
          {lowStock > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#FAEEDA', color: '#633806', fontSize: 11, fontWeight: 700, padding: '5px 11px', borderRadius: 20, border: '1px solid #FAC775' }}>
              <FiAlertTriangle size={12} /> {lowStock} stock alert{lowStock > 1 ? 's' : ''}
            </div>
          )}
          {!isMobile && (
            <button onClick={handleExport} style={S.btnOutline}>
              <FiDownload size={13} /> Export CSV
            </button>
          )}
          <button onClick={() => { setEditProduct(null); setShowAddProduct(true) }} style={S.btnPrimary}>
            <FiPlus size={14} /> {isMobile ? 'Add' : 'Add product'}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: isMobile ? '12px 14px' : '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: col4, gap: 12 }}>
          <KpiCard label="Today's Revenue" value={<AnimCounter value={totalRevenue} prefix="KES " />} sub="↑ +12% vs yesterday" Icon={FiTrendingUp} iconBg="#f0faf5" accent="#1D9E75" />
          <KpiCard label="Orders Today"    value={<AnimCounter value={totalOrders} />}                sub={`Avg ${fmt(avgOrder)} / order`} Icon={FiShoppingBag} iconBg="#eff8ff" accent="#185FA5" subColor="#185FA5" />
          <KpiCard label="M-Pesa Collected" value={<AnimCounter value={48200 + liveRevenue * 0.6} prefix="KES " />} sub={`${38 + Math.round(liveOrders * 0.6)} transactions`} Icon={IoPhonePortraitOutline} iconBg="#f0faf5" accent="#1D9E75" />
          <KpiCard label="Kitchen Active"  value={`${activeKitchen}`} sub={readyTickets > 0 ? `${readyTickets} ready to serve` : 'All in progress'} Icon={TbChefHat} iconBg="#fff5f0" accent="#D85A30" subColor={readyTickets > 0 ? '#1D9E75' : '#D85A30'} />
        </div>

        {/* Chart + Payments */}
        <div style={{ display: 'grid', gridTemplateColumns: col2, gap: 16 }}>
          <div style={S.card}>
            <div style={S.cardHeader}>
              <div>
                <div style={S.cardTitle}>Weekly performance</div>
                <div style={S.cardSub}>{fmt(WEEK_REVENUE.reduce((a, b) => a + b, 0))} this week</div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[{ k: 'revenue', Icon: TbChartBar }, { k: 'orders', Icon: TbChartLine }].map(({ k, Icon }) => (
                  <button key={k} onClick={() => setChartTab(k)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: 'none', background: chartTab === k ? '#f0faf5' : 'transparent', color: chartTab === k ? '#0F6E56' : '#aaa', fontSize: 11, fontWeight: chartTab === k ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                    <Icon size={13} />
                    {!isMobile && (k.charAt(0).toUpperCase() + k.slice(1))}
                  </button>
                ))}
              </div>
            </div>
            <BarChart data={chartTab === 'revenue' ? WEEK_REVENUE : WEEK_ORDERS} labels={WEEK_DAYS} isRevenue={chartTab === 'revenue'} />
          </div>

          <div style={S.card}>
            <div style={S.cardHeader}>
              <div>
                <div style={S.cardTitle}>Payment breakdown</div>
                <div style={S.cardSub}>{fmt(totalRevenue)} total collected</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {PAYMENT_METHODS.map(m => {
                const pct = Math.round((m.revenue / totalRevenue) * 100)
                return (
                  <div key={m.key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${m.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <m.Icon size={15} color={m.color} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', lineHeight: 1 }}>{m.label}</div>
                          <div style={{ fontSize: 10, color: '#aaa' }}>{m.orders} orders</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>{fmt(m.revenue)}</div>
                        <div style={{ fontSize: 10, color: '#aaa' }}>{pct}%</div>
                      </div>
                    </div>
                    <div style={{ height: 5, background: '#f0f0ec', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: m.color, borderRadius: 4, transition: 'width 0.7s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Best Sellers + Recent Orders */}
        <div style={{ display: 'grid', gridTemplateColumns: col2, gap: 16 }}>
          <div style={S.card}>
            <div style={S.cardHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <RiFireLine size={16} color="#D85A30" />
                <div style={S.cardTitle}>Best sellers</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {products.slice(0, 7).map((item, i) => {
                const pct = Math.round((item.qty / (products[0]?.qty || 1)) * 100)
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < Math.min(products.length, 7) - 1 ? '1px solid #f5f5f0' : 'none' }}>
                    <span style={{ fontSize: 11, color: '#ccc', fontWeight: 700, width: 16, textAlign: 'right' }}>{i + 1}</span>
                    {item.image && (
                      <div style={{ width: 28, height: 28, borderRadius: 6, overflow: 'hidden', background: '#f0f0ec', flexShrink: 0 }}>
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                      <div style={{ fontSize: 10, color: '#aaa' }}>{item.category}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {!isMobile && (
                        <div style={{ width: 70, height: 4, background: '#f0f0ec', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: i === 0 ? '#1D9E75' : '#9FE1CB', borderRadius: 3 }} />
                        </div>
                      )}
                      <span style={{ fontSize: 12, color: '#555', width: 26, textAlign: 'right' }}>{item.qty}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, fontWeight: 600, color: item.up ? '#1D9E75' : '#E24B4A', width: 40, justifyContent: 'flex-end' }}>
                        {item.up ? <FiArrowUpRight size={12} /> : <FiArrowDownRight size={12} />}{item.trend}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recent completed orders from context */}
          <div style={S.card}>
            <div style={S.cardHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <FiShoppingBag size={15} color="#185FA5" />
                <div style={S.cardTitle}>Recent orders</div>
              </div>
              <span onClick={() => navigate('/reports')} style={{ fontSize: 12, color: '#1D9E75', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2 }}>View all <FiChevronRight size={12} /></span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {orderHistory.slice(0, 6).map(order => {
                const methodColor = { mpesa: '#1D9E75', cash: '#BA7517', card: '#185FA5' }[order.method] || '#888'
                const methodBg    = { mpesa: '#f0faf5', cash: '#fff8ed', card: '#eff8ff' }[order.method] || '#f5f5f0'
                return (
                  <div key={order.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px', borderRadius: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#111', minWidth: 52 }}>{order.id}</span>
                    <span style={{ fontSize: 12, color: '#555', flex: 1 }}>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                    <span style={{ fontSize: 10, background: methodBg, color: methodColor, padding: '2px 7px', borderRadius: 12, fontWeight: 600, textTransform: 'uppercase' }}>{order.method}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#085041' }}>{fmt(order.total)}</span>
                  </div>
                )
              })}
              {orderHistory.length === 0 && <div style={{ textAlign: 'center', color: '#ccc', fontSize: 13, padding: '20px 0' }}>No completed orders yet. Take a sale in POS!</div>}
            </div>
          </div>
        </div>

        {/* Stock Alerts */}
        <div style={S.card}>
          <div style={S.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MdOutlineInventory2 size={16} color="#BA7517" />
              <div>
                <div style={S.cardTitle}>Stock alerts</div>
                <div style={S.cardSub}>{inventory.length} items need attention</div>
              </div>
            </div>
          </div>
          {inventory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#aaa', fontSize: 13 }}>
              <FiCheck size={24} color="#1D9E75" style={{ display: 'block', margin: '0 auto 8px' }} />
              All stock levels are healthy!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: 8 }}>
              {inventory.map(item => {
                const isOut = item.status === 'out'
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, background: isOut ? '#fff5f5' : '#fffbf0', border: `1px solid ${isOut ? '#fcc' : '#fce2a0'}`, gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {isOut ? <LuPackageOpen size={16} color="#A32D2D" /> : <LuPackageCheck size={16} color="#BA7517" />}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: '#999' }}>{isOut ? 'Out of stock' : `${item.stock} ${item.unit} left`}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: isOut ? '#FCEBEB' : '#FAEEDA', color: isOut ? '#A32D2D' : '#633806' }}>{isOut ? 'OUT' : 'LOW'}</span>
                      <button onClick={() => setRestockItem(item)} style={{ background: '#f0faf5', color: '#0F6E56', border: '1px solid #9FE1CB', borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FiPlus size={11} /> Restock
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {showAddProduct && <AddProductModal editProduct={editProduct} onClose={() => { setShowAddProduct(false); setEditProduct(null) }} onAdd={handleAddProduct} />}
      {restockItem    && <RestockModal item={restockItem} onClose={() => setRestockItem(null)} onRestock={handleRestock} />}
    </div>
  )
}

const S = {
  card:       { background: '#fff', border: '1px solid #e8e8e3', borderRadius: 16, padding: '18px 20px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  cardTitle:  { fontSize: 14, fontWeight: 700, color: '#111' },
  cardSub:    { fontSize: 11, color: '#aaa', marginTop: 2 },
  btnPrimary: { display: 'flex', alignItems: 'center', gap: 5, background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
  btnOutline: { display: 'flex', alignItems: 'center', gap: 5, background: '#fff', color: '#555', border: '1px solid #e0e0d8', borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' },
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 6 }
const errStyle   = { fontSize: 11, color: '#e55', marginTop: 4 }

export default DashBoard