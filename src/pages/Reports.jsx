import React, { useState } from 'react'
import { FiDownload, FiArrowUpRight, FiArrowDownRight, FiX, FiCheck, FiCalendar } from 'react-icons/fi'
import { MdOutlineInventory2 } from 'react-icons/md'
import { IoPhonePortraitOutline } from 'react-icons/io5'
import { BsCashCoin, BsCreditCard2Back, BsFilePdf, BsFileEarmarkExcel } from 'react-icons/bs'
import { TbMeat, TbFish, TbBowlChopsticks, TbBottle, TbCup, TbBread } from 'react-icons/tb'
import { LuLeaf, LuPackageOpen, LuPackageCheck } from 'react-icons/lu'
import { RiFireLine } from 'react-icons/ri'
import { useApp } from '../context/AppContext'

const fmt    = (n) => `KES ${Math.round(n).toLocaleString('en-KE')}`
const fmtNum = (n) => Math.round(n).toLocaleString('en-KE')
const fmtRaw = (n) => Math.round(n).toString()

const RANGE_OPTIONS = [
  { key: 'today',   label: 'Today'        },
  { key: 'week',    label: 'This week'    },
  { key: 'month',   label: 'This month'   },
  { key: 'quarter', label: 'This quarter' },
]

const REPORT_DATA = {
  today: {
    gross: 102500, net: 88362, tax: 14138, discounts: 0, orders: 58, avgOrder: 1767, refunds: 0, prevGross: 83000, prevOrders: 46,
    chart: [8200, 12400, 9800, 15600, 22100, 18400, 16000], chartLabels: ['8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm'],
    payments: [{ key: 'mpesa', label: 'M-Pesa STK', Icon: IoPhonePortraitOutline, amount: 62000, orders: 42, color: '#1D9E75' }, { key: 'cash', label: 'Cash', Icon: BsCashCoin, amount: 25800, orders: 10, color: '#BA7517' }, { key: 'card', label: 'Card', Icon: BsCreditCard2Back, amount: 14700, orders: 6, color: '#185FA5' }],
    topItems: [{ name: 'Nyama Choma', qty: 62, revenue: 9300, category: 'Mains', trend: '+8%', up: true, Icon: TbMeat, color: '#993C1D' }, { name: 'Pilau Large', qty: 54, revenue: 5400, category: 'Mains', trend: '+3%', up: true, Icon: TbBowlChopsticks, color: '#854F0B' }, { name: 'Tusker Beer', qty: 49, revenue: 2940, category: 'Drinks', trend: '+15%', up: true, Icon: TbBottle, color: '#BA7517' }, { name: 'Chips Masala', qty: 41, revenue: 2460, category: 'Mains', trend: '-2%', up: false, Icon: TbMeat, color: '#D85A30' }, { name: 'Fresh Juice', qty: 38, revenue: 3040, category: 'Drinks', trend: '+6%', up: true, Icon: TbCup, color: '#D85A30' }, { name: 'Tilapia Fry', qty: 31, revenue: 3720, category: 'Mains', trend: '+1%', up: true, Icon: TbFish, color: '#185FA5' }, { name: 'Mandazi × 3', qty: 28, revenue: 1120, category: 'Desserts', trend: '+4%', up: true, Icon: TbBread, color: '#BA7517' }],
    inventory: [{ name: 'Tilapia Fry', stock: 0, unit: 'pieces', status: 'out' }, { name: 'Biryani', stock: 0, unit: 'portions', status: 'out' }, { name: 'Pilau Large', stock: 6, unit: 'portions', status: 'low' }, { name: 'Samosa × 3', stock: 3, unit: 'portions', status: 'low' }],
  },
  week: {
    gross: 487500, net: 420258, tax: 67242, discounts: 0, orders: 271, avgOrder: 1799, refunds: 1200, prevGross: 421000, prevOrders: 234,
    chart: [52000, 61000, 48000, 75000, 83000, 66000, 102500], chartLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    payments: [{ key: 'mpesa', label: 'M-Pesa STK', Icon: IoPhonePortraitOutline, amount: 295000, orders: 180, color: '#1D9E75' }, { key: 'cash', label: 'Cash', Icon: BsCashCoin, amount: 121000, orders: 62, color: '#BA7517' }, { key: 'card', label: 'Card', Icon: BsCreditCard2Back, amount: 71500, orders: 29, color: '#185FA5' }],
    topItems: [{ name: 'Nyama Choma', qty: 290, revenue: 43500, category: 'Mains', trend: '+12%', up: true, Icon: TbMeat, color: '#993C1D' }, { name: 'Pilau Large', qty: 245, revenue: 24500, category: 'Mains', trend: '+5%', up: true, Icon: TbBowlChopsticks, color: '#854F0B' }, { name: 'Tusker Beer', qty: 218, revenue: 13080, category: 'Drinks', trend: '+9%', up: true, Icon: TbBottle, color: '#BA7517' }, { name: 'Tilapia Fry', qty: 185, revenue: 22200, category: 'Mains', trend: '-4%', up: false, Icon: TbFish, color: '#185FA5' }, { name: 'Chips Masala', qty: 164, revenue: 9840, category: 'Mains', trend: '+2%', up: true, Icon: TbMeat, color: '#D85A30' }, { name: 'Fresh Juice', qty: 142, revenue: 11360, category: 'Drinks', trend: '+7%', up: true, Icon: TbCup, color: '#D85A30' }, { name: 'Ugali+Sukuma', qty: 130, revenue: 9100, category: 'Mains', trend: '+1%', up: true, Icon: LuLeaf, color: '#3B6D11' }],
    inventory: [{ name: 'Tilapia Fry', stock: 0, unit: 'pieces', status: 'out' }, { name: 'Biryani', stock: 0, unit: 'portions', status: 'out' }, { name: 'Pilau Large', stock: 6, unit: 'portions', status: 'low' }, { name: 'Samosa × 3', stock: 3, unit: 'portions', status: 'low' }],
  },
  month: {
    gross: 2100000, net: 1810344, tax: 289656, discounts: 12000, orders: 1182, avgOrder: 1776, refunds: 5400, prevGross: 1930000, prevOrders: 1085,
    chart: [62000,71000,58000,80000,92000,74000,105000,88000,95000,70000,84000,110000,98000,76000,102500,89000,91000,84000,97000,103000,88000,78000,95000,108000,87000,74000,99000,112000,95000,102500],
    chartLabels: Array.from({length:30},(_,i)=>`${i+1}`),
    payments: [{ key: 'mpesa', label: 'M-Pesa STK', Icon: IoPhonePortraitOutline, amount: 1270000, orders: 716, color: '#1D9E75' }, { key: 'cash', label: 'Cash', Icon: BsCashCoin, amount: 523000, orders: 269, color: '#BA7517' }, { key: 'card', label: 'Card', Icon: BsCreditCard2Back, amount: 307000, orders: 125, color: '#185FA5' }],
    topItems: [{ name: 'Nyama Choma', qty: 1240, revenue: 186000, category: 'Mains', trend: '+10%', up: true, Icon: TbMeat, color: '#993C1D' }, { name: 'Pilau Large', qty: 1020, revenue: 102000, category: 'Mains', trend: '+7%', up: true, Icon: TbBowlChopsticks, color: '#854F0B' }, { name: 'Tusker Beer', qty: 940, revenue: 56400, category: 'Drinks', trend: '+11%', up: true, Icon: TbBottle, color: '#BA7517' }, { name: 'Tilapia Fry', qty: 820, revenue: 98400, category: 'Mains', trend: '-1%', up: false, Icon: TbFish, color: '#185FA5' }, { name: 'Chips Masala', qty: 710, revenue: 42600, category: 'Mains', trend: '+3%', up: true, Icon: TbMeat, color: '#D85A30' }, { name: 'Fresh Juice', qty: 680, revenue: 54400, category: 'Drinks', trend: '+8%', up: true, Icon: TbCup, color: '#D85A30' }, { name: 'Ugali+Sukuma', qty: 610, revenue: 42700, category: 'Mains', trend: '+2%', up: true, Icon: LuLeaf, color: '#3B6D11' }],
    inventory: [{ name: 'Tilapia Fry', stock: 0, unit: 'pieces', status: 'out' }, { name: 'Biryani', stock: 0, unit: 'portions', status: 'out' }, { name: 'Pilau Large', stock: 6, unit: 'portions', status: 'low' }, { name: 'Samosa × 3', stock: 3, unit: 'portions', status: 'low' }],
  },
  quarter: {
    gross: 6300000, net: 5431034, tax: 868966, discounts: 38000, orders: 3546, avgOrder: 1776, refunds: 18000, prevGross: 5800000, prevOrders: 3210,
    chart: [1980000, 2120000, 2200000], chartLabels: ['Month 1', 'Month 2', 'Month 3'],
    payments: [{ key: 'mpesa', label: 'M-Pesa STK', Icon: IoPhonePortraitOutline, amount: 3810000, orders: 2148, color: '#1D9E75' }, { key: 'cash', label: 'Cash', Icon: BsCashCoin, amount: 1569000, orders: 807, color: '#BA7517' }, { key: 'card', label: 'Card', Icon: BsCreditCard2Back, amount: 921000, orders: 375, color: '#185FA5' }],
    topItems: [{ name: 'Nyama Choma', qty: 3720, revenue: 558000, category: 'Mains', trend: '+14%', up: true, Icon: TbMeat, color: '#993C1D' }, { name: 'Pilau Large', qty: 3060, revenue: 306000, category: 'Mains', trend: '+9%', up: true, Icon: TbBowlChopsticks, color: '#854F0B' }, { name: 'Tusker Beer', qty: 2820, revenue: 169200, category: 'Drinks', trend: '+13%', up: true, Icon: TbBottle, color: '#BA7517' }, { name: 'Tilapia Fry', qty: 2460, revenue: 295200, category: 'Mains', trend: '-3%', up: false, Icon: TbFish, color: '#185FA5' }, { name: 'Chips Masala', qty: 2130, revenue: 127800, category: 'Mains', trend: '+4%', up: true, Icon: TbMeat, color: '#D85A30' }, { name: 'Fresh Juice', qty: 2040, revenue: 163200, category: 'Drinks', trend: '+9%', up: true, Icon: TbCup, color: '#D85A30' }, { name: 'Ugali+Sukuma', qty: 1830, revenue: 128100, category: 'Mains', trend: '+5%', up: true, Icon: LuLeaf, color: '#3B6D11' }],
    inventory: [{ name: 'Tilapia Fry', stock: 0, unit: 'pieces', status: 'out' }, { name: 'Biryani', stock: 0, unit: 'portions', status: 'out' }, { name: 'Pilau Large', stock: 6, unit: 'portions', status: 'low' }, { name: 'Samosa × 3', stock: 3, unit: 'portions', status: 'low' }],
  },
}

// ── Toast ─────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  React.useEffect(() => { const t = setTimeout(onDone, 2200); return () => clearTimeout(t) }, [])
  return (
    <div style={{ position: 'fixed', bottom: 28, right: 28, background: '#1a1a1a', color: '#fff', borderRadius: 10, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600, zIndex: 9999, boxShadow: '0 8px 32px rgba(0,0,0,0.22)' }}>
      <FiCheck size={15} color="#1D9E75" /> {msg}
    </div>
  )
}

// ── Date Range Picker ─────────────────────────────────────────
function DateRangePicker({ onClose, onApply }) {
  const today = new Date()
  const [from, setFrom] = useState(today.toISOString().split('T')[0])
  const [to,   setTo]   = useState(today.toISOString().split('T')[0])
  const presets = [
    { label: 'Today',        fn: () => { const d = today.toISOString().split('T')[0]; setFrom(d); setTo(d) } },
    { label: 'Yesterday',    fn: () => { const d = new Date(today - 86400000).toISOString().split('T')[0]; setFrom(d); setTo(d) } },
    { label: 'Last 7 days',  fn: () => { setFrom(new Date(today - 6*86400000).toISOString().split('T')[0]); setTo(today.toISOString().split('T')[0]) } },
    { label: 'Last 30 days', fn: () => { setFrom(new Date(today - 29*86400000).toISOString().split('T')[0]); setTo(today.toISOString().split('T')[0]) } },
    { label: 'This month',   fn: () => { setFrom(new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]); setTo(today.toISOString().split('T')[0]) } },
  ]
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 380, boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#111' }}>Custom date range</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' }}><FiX size={18} /></button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
          {presets.map(p => <button key={p.label} onClick={p.fn} style={{ padding: '5px 12px', borderRadius: 20, border: '1px solid #e0e0d8', background: '#fafaf8', color: '#555', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{p.label}</button>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 6 }}>From</label>
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 6 }}>To</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1.5px solid #e0e0d8', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 11, borderRadius: 8, border: '1.5px solid #e0e0d8', background: '#fff', color: '#555', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          <button onClick={() => { onApply(from, to); onClose() }} style={{ flex: 2, padding: 11, borderRadius: 8, border: 'none', background: '#1D9E75', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Apply range</button>
        </div>
      </div>
    </div>
  )
}

// ── Mini Bar ──────────────────────────────────────────────────
function MiniBar({ data, labels }) {
  const max  = Math.max(...data.filter(Boolean))
  const show = data.length > 14 ? data.slice(-14) : data
  const showLabels = data.length > 14 ? labels.slice(-14) : labels
  const [hov, setHov] = useState(null)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 120 }}>
      {show.map((v, i) => {
        if (!v) return <div key={i} style={{ flex: 1 }} />
        const pct    = Math.round((v / max) * 100)
        const isLast = i === show.length - 1
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, position: 'relative', cursor: 'default' }} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
            {hov === i && <div style={{ position: 'absolute', bottom: 'calc(100% + 2px)', left: '50%', transform: 'translateX(-50%)', background: '#111', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap', zIndex: 10 }}>{fmt(v)}</div>}
            <div style={{ width: '100%', height: `${pct}%`, minHeight: 4, background: isLast ? '#1D9E75' : hov === i ? '#9FE1CB' : '#e8f5f0', borderRadius: '4px 4px 0 0' }} />
            {showLabels.length <= 12 && <span style={{ fontSize: 9, color: isLast ? '#1D9E75' : '#ccc', fontWeight: isLast ? 700 : 400 }}>{showLabels[i]}</span>}
          </div>
        )
      })}
    </div>
  )
}

// ── KPI Card ──────────────────────────────────────────────────
function KpiCard({ label, value, sub, subUp, accent = '#1D9E75' }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e8e8e3', borderRadius: 14, padding: '16px 18px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accent }} />
      <div style={{ fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 600, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: '#111', letterSpacing: '-0.6px', lineHeight: 1.1 }}>{value}</div>
      {sub && (
        <div style={{ fontSize: 11, color: subUp === null ? '#aaa' : subUp ? '#1D9E75' : '#E24B4A', fontWeight: 600, marginTop: 6, display: 'flex', alignItems: 'center', gap: 3 }}>
          {subUp === true  && <FiArrowUpRight size={11} />}
          {subUp === false && <FiArrowDownRight size={11} />}
          {sub}
        </div>
      )}
    </div>
  )
}

// ── Export helpers ────────────────────────────────────────────
function exportCSV(d, rangeLabel) {
  const rows = [['RestoPOS Report', rangeLabel, new Date().toLocaleString('en-KE')], [], ['Metric', 'Value'], ['Gross Revenue', fmtRaw(d.gross)], ['Net Revenue', fmtRaw(d.net)], ['VAT 16%', fmtRaw(d.tax)], ['Orders', fmtRaw(d.orders)], [], ['PAYMENTS'], ['Method', 'Amount', 'Orders'], ...d.payments.map(p => [p.label, fmtRaw(p.amount), fmtRaw(p.orders)]), [], ['TOP SELLERS'], ['Rank', 'Item', 'Category', 'Qty', 'Revenue', 'Trend'], ...d.topItems.map((item, i) => [i+1, item.name, item.category, item.qty, fmtRaw(item.revenue), item.trend])]
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')], { type: 'text/csv' })); a.download = `restopos-${rangeLabel}.csv`; a.click()
}

function exportPDF(d, rangeLabel) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>RestoPOS Report</title><style>body{font-family:Helvetica,sans-serif;padding:40px;max-width:800px;margin:0 auto}h1{color:#085041;font-size:22px}h2{font-size:14px;border-bottom:2px solid #1D9E75;padding-bottom:6px;margin-top:28px;text-transform:uppercase}table{width:100%;border-collapse:collapse;font-size:13px}th{padding:8px 10px;background:#f5f5f0;text-align:left;font-size:11px;text-transform:uppercase}td{padding:8px 10px;border-bottom:1px solid #f0f0ec}.val{font-weight:700;color:#085041}.up{color:#1D9E75}.dn{color:#E24B4A}</style></head><body><h1>RestoPOS — ${rangeLabel}</h1><p style="color:#888;font-size:13px">Generated: ${new Date().toLocaleString('en-KE')}</p><h2>Summary</h2><table><tr><td>Gross Revenue</td><td class="val">${fmt(d.gross)}</td><td>Net Revenue</td><td class="val">${fmt(d.net)}</td></tr><tr><td>VAT (16%)</td><td class="val">${fmt(d.tax)}</td><td>Orders</td><td class="val">${fmtNum(d.orders)}</td></tr></table><h2>Payment Methods</h2><table><thead><tr><th>Method</th><th>Amount</th><th>Orders</th><th>Share</th></tr></thead><tbody>${d.payments.map(p=>`<tr><td>${p.label}</td><td class="val">${fmt(p.amount)}</td><td>${fmtNum(p.orders)}</td><td>${Math.round(p.amount/d.gross*100)}%</td></tr>`).join('')}</tbody></table><h2>Top Sellers</h2><table><thead><tr><th>#</th><th>Item</th><th>Category</th><th>Qty</th><th>Revenue</th><th>Trend</th></tr></thead><tbody>${d.topItems.map((item,i)=>`<tr><td>${i+1}</td><td><strong>${item.name}</strong></td><td>${item.category}</td><td>${fmtNum(item.qty)}</td><td class="val">${fmt(item.revenue)}</td><td class="${item.up?'up':'dn'}">${item.trend}</td></tr>`).join('')}</tbody></table></body></html>`
  const win = window.open('', '_blank'); if (win) { win.document.write(html); win.document.close(); setTimeout(() => win.print(), 600) }
}

// ── Main ──────────────────────────────────────────────────────
const Reports = () => {
  const { orderHistory } = useApp()
  const [range,          setRange]       = useState('today')
  const [topItemsSort,   setSort]        = useState('qty')
  const [showDatePicker, setDatePicker]  = useState(false)
  const [customRange,    setCustomRange] = useState(null)
  const [toast,          setToast]       = useState(null)
  const [isMobile]                       = useState(() => window.innerWidth < 640)

  const d           = REPORT_DATA[range]
  const rangeLabel  = customRange ? `${customRange.from} → ${customRange.to}` : (RANGE_OPTIONS.find(r => r.key === range)?.label || range)
  const grossChange = Math.round(((d.gross - d.prevGross) / d.prevGross) * 100)
  const ordersChange = Math.round(((d.orders - d.prevOrders) / d.prevOrders) * 100)
  const totalPayments = d.payments.reduce((s, p) => s + p.amount, 0)
  const sortedItems   = [...d.topItems].sort((a, b) => topItemsSort === 'qty' ? b.qty - a.qty : b.revenue - a.revenue)

  // Merge live completed orders into reports
  const liveToday = orderHistory.filter(o => Date.now() - o.completedAt < 24 * 60 * 60 * 1000)
  const liveRevenue = liveToday.reduce((s, o) => s + o.total, 0)
  const displayGross = d.gross + (range === 'today' ? liveRevenue : 0)

  const col2 = isMobile ? '1fr' : '1fr 1fr'
  const col4 = isMobile ? '1fr 1fr' : 'repeat(4, 1fr)'

  const showToast = (msg) => { setToast(msg) }

  return (
    <div style={{ minHeight: '100%', background: '#f5f5f0', fontFamily: "'DM Sans','Helvetica Neue',sans-serif", overflowY: 'auto' }}>

      {/* Top bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e8e8e3', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#111', letterSpacing: '-0.3px' }}>Reports & Analytics</div>
          <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>
            RestoPOS — Mombasa
            {customRange && <span style={{ marginLeft: 8, color: '#1D9E75', fontWeight: 600 }}>📅 {customRange.from} → {customRange.to}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: '#f5f5f0', borderRadius: 8, padding: 3, border: '1px solid #e0e0d8' }}>
            {RANGE_OPTIONS.map(r => (
              <button key={r.key} onClick={() => { setRange(r.key); setCustomRange(null) }} style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: range === r.key && !customRange ? '#fff' : 'transparent', color: range === r.key && !customRange ? '#111' : '#aaa', fontSize: 12, fontWeight: range === r.key && !customRange ? 700 : 400, cursor: 'pointer', fontFamily: 'inherit', boxShadow: range === r.key && !customRange ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={() => setDatePicker(true)} style={{ display: 'flex', alignItems: 'center', gap: 5, background: customRange ? '#f0faf5' : '#fff', color: customRange ? '#0F6E56' : '#555', border: `1px solid ${customRange ? '#9FE1CB' : '#e0e0d8'}`, borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: customRange ? 700 : 400 }}>
            <FiCalendar size={13} /> {customRange ? 'Custom ✓' : 'Custom'}
          </button>
          <button onClick={() => { exportPDF(d, rangeLabel); showToast('Opening print dialog…') }} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fff', color: '#555', border: '1px solid #e0e0d8', borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
            <BsFilePdf size={14} color="#E24B4A" /> PDF
          </button>
          <button onClick={() => { exportCSV(d, rangeLabel); showToast('CSV downloaded!') }} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            <FiDownload size={13} /> Export CSV
          </button>
        </div>
      </div>

      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* KPI row */}
        <div style={{ display: 'grid', gridTemplateColumns: col4, gap: 12 }}>
          <KpiCard label="Gross Revenue" value={fmt(displayGross)}      sub={`${grossChange > 0 ? '+' : ''}${grossChange}% vs prev period`}  subUp={grossChange >= 0}   accent="#1D9E75" />
          <KpiCard label="Net Revenue"   value={fmt(d.net)}             sub="After VAT deduction"                                               subUp={true}               accent="#185FA5" />
          <KpiCard label="VAT Collected" value={fmt(d.tax)}             sub="16% rate"                                                          subUp={null}               accent="#BA7517" />
          <KpiCard label="Total Orders"  value={fmtNum(d.orders)}       sub={`${ordersChange > 0 ? '+' : ''}${ordersChange}% vs prev period`}  subUp={ordersChange >= 0}  accent="#D85A30" />
        </div>

        {/* Secondary KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)', gap: 12 }}>
          <KpiCard label="Avg Order Value" value={fmt(d.avgOrder)}                                         accent="#1D9E75" />
          <KpiCard label="Discounts Given" value={d.discounts > 0 ? fmt(d.discounts) : 'None'}             accent="#aaa" />
          <KpiCard label="Refunds"         value={d.refunds > 0 ? fmt(d.refunds) : 'None'}                 accent="#E24B4A" />
        </div>

        {/* Chart + Payments */}
        <div style={{ display: 'grid', gridTemplateColumns: col2, gap: 16 }}>
          <div style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={S.title}>Revenue over time</div>
                <div style={S.sub}>{rangeLabel}</div>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#085041', letterSpacing: '-0.4px' }}>{fmt(displayGross)}</div>
            </div>
            <MiniBar data={d.chart} labels={d.chartLabels} />
          </div>
          <div style={S.card}>
            <div style={S.title}>Payment breakdown</div>
            <div style={{ ...S.sub, marginBottom: 16 }}>{fmt(totalPayments)} total</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {d.payments.map(p => {
                const pct = Math.round((p.amount / totalPayments) * 100)
                return (
                  <div key={p.key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${p.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p.Icon size={15} color={p.color} /></div>
                        <div><div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', lineHeight: 1 }}>{p.label}</div><div style={{ fontSize: 10, color: '#aaa' }}>{fmtNum(p.orders)} orders</div></div>
                      </div>
                      <div style={{ textAlign: 'right' }}><div style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>{fmt(p.amount)}</div><div style={{ fontSize: 10, color: '#aaa' }}>{pct}%</div></div>
                    </div>
                    <div style={{ height: 5, background: '#f0f0ec', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: p.color, borderRadius: 4, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Top Sellers + Inventory */}
        <div style={{ display: 'grid', gridTemplateColumns: col2, gap: 16 }}>
          <div style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <RiFireLine size={16} color="#D85A30" />
                <div style={S.title}>Best sellers</div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[{ k: 'qty', label: 'Qty' }, { k: 'revenue', label: 'Revenue' }].map(s => (
                  <button key={s.k} onClick={() => setSort(s.k)} style={{ padding: '3px 10px', borderRadius: 6, border: 'none', background: topItemsSort === s.k ? '#f0faf5' : 'transparent', color: topItemsSort === s.k ? '#0F6E56' : '#aaa', fontSize: 11, fontWeight: topItemsSort === s.k ? 700 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{s.label}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {sortedItems.map((item, i) => {
                const maxVal = topItemsSort === 'qty' ? sortedItems[0].qty : sortedItems[0].revenue
                const val    = topItemsSort === 'qty' ? item.qty : item.revenue
                const pct    = Math.round((val / maxVal) * 100)
                const Icon   = item.Icon
                return (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < sortedItems.length - 1 ? '1px solid #f5f5f0' : 'none' }}>
                    <span style={{ fontSize: 11, color: '#ccc', fontWeight: 700, width: 16, textAlign: 'right' }}>{i + 1}</span>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon size={13} color={item.color} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                      <div style={{ fontSize: 10, color: '#aaa' }}>{item.category}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      {!isMobile && <div style={{ width: 60, height: 4, background: '#f0f0ec', borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', width: `${pct}%`, background: i === 0 ? '#1D9E75' : '#9FE1CB', borderRadius: 3 }} /></div>}
                      <span style={{ fontSize: 12, color: '#555', minWidth: 40, textAlign: 'right' }}>{topItemsSort === 'qty' ? `×${fmtNum(item.qty)}` : fmt(item.revenue)}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, fontWeight: 600, color: item.up ? '#1D9E75' : '#E24B4A', width: 40, justifyContent: 'flex-end' }}>
                        {item.up ? <FiArrowUpRight size={11} /> : <FiArrowDownRight size={11} />}{item.trend}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Inventory + summary */}
          <div style={S.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <MdOutlineInventory2 size={16} color="#BA7517" />
              <div><div style={S.title}>Stock alerts</div><div style={S.sub}>{d.inventory.length} items need attention</div></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {d.inventory.map(item => {
                const isOut = item.status === 'out'
                return (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, background: isOut ? '#fff5f5' : '#fffbf0', border: `1px solid ${isOut ? '#fcc' : '#fce2a0'}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {isOut ? <LuPackageOpen size={15} color="#A32D2D" /> : <LuPackageCheck size={15} color="#BA7517" />}
                      <div><div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{item.name}</div><div style={{ fontSize: 11, color: '#999' }}>{isOut ? 'Out of stock' : `${item.stock} ${item.unit} left`}</div></div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: isOut ? '#FCEBEB' : '#FAEEDA', color: isOut ? '#A32D2D' : '#633806' }}>{isOut ? 'OUT' : 'LOW'}</span>
                  </div>
                )
              })}
            </div>

            {/* Live orders from context */}
            {orderHistory.length > 0 && (
              <>
                <div style={{ fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 600, marginBottom: 10 }}>Live completed orders ({orderHistory.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 14 }}>
                  {orderHistory.slice(0, 4).map(o => (
                    <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 8, background: '#f8f8f5', fontSize: 12 }}>
                      <span style={{ fontWeight: 700, color: '#111' }}>{o.id}</span>
                      <span style={{ color: '#aaa' }}>{o.items.length} items</span>
                      <span style={{ color: { mpesa: '#1D9E75', cash: '#BA7517', card: '#185FA5' }[o.method] || '#888', fontWeight: 600, textTransform: 'uppercase', fontSize: 10 }}>{o.method}</span>
                      <span style={{ fontWeight: 700, color: '#085041' }}>{fmt(o.total)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Summary table */}
            <div style={{ background: '#f5f5f0', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 600, marginBottom: 10 }}>Period Summary</div>
              {[['Gross Revenue', fmt(displayGross), '#085041'], ['Net Revenue', fmt(d.net), '#0C447C'], ['Tax (VAT 16%)', fmt(d.tax), '#633806'], ['Orders', fmtNum(d.orders), '#1a1a1a'], ['Avg Order', fmt(d.avgOrder), '#1a1a1a']].map(([label, value, color]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #e8e8e0' }}>
                  <span style={{ fontSize: 12, color: '#888' }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button onClick={() => { exportPDF(d, rangeLabel); showToast('Opening print dialog…') }} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1px solid #e0e0d8', background: '#fff', color: '#E24B4A', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                <BsFilePdf size={13} /> PDF
              </button>
              <button onClick={() => { exportCSV(d, rangeLabel); showToast('CSV downloaded!') }} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', background: '#1D9E75', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                <FiDownload size={13} /> CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {showDatePicker && <DateRangePicker onClose={() => setDatePicker(false)} onApply={(from, to) => { setCustomRange({ from, to }); setRange('week'); showToast(`Custom range: ${from} → ${to}`) }} />}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  )
}

const S = {
  card:  { background: '#fff', border: '1px solid #e8e8e3', borderRadius: 16, padding: '18px 20px' },
  title: { fontSize: 14, fontWeight: 700, color: '#111' },
  sub:   { fontSize: 11, color: '#aaa', marginTop: 2 },
}

export default Reports