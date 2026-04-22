import React, { useState, useEffect } from 'react'
import { Route, Routes, useNavigate, useLocation } from 'react-router-dom'
import DashBoard from './pages/DashBoard'
import Kitchen from './pages/Kitchen'
import Reports from './pages/Reports'
import { POS } from './pages/POS'
import { AppProvider, useApp } from './context/AppContext'
import { PiCashRegisterLight } from 'react-icons/pi'
import { TbChefHat } from 'react-icons/tb'
import { RiDashboardLine } from 'react-icons/ri'
import { IoReceiptOutline } from 'react-icons/io5'
import { MdOutlineLocalBar } from 'react-icons/md'
import { FiCheck } from 'react-icons/fi'

// ── Nav items ────────────────────────────────────────────────
const NAV_ITEMS = [
  { path: '/',          label: 'POS',       Icon: PiCashRegisterLight },
  { path: '/kitchen',   label: 'Kitchen',   Icon: TbChefHat           },
  { path: '/dashboard', label: 'Dashboard', Icon: RiDashboardLine      },
  { path: '/reports',   label: 'Reports',   Icon: IoReceiptOutline     },
]

// ── Sidebar (desktop) ────────────────────────────────────────
function Sidebar() {
  const { newOrdersBadge } = useApp()
  const navigate  = useNavigate()
  const location  = useLocation()

  return (
    <div style={{
      width: 64, background: '#111', display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: '16px 0', gap: 4, flexShrink: 0,
      borderRight: '1px solid #1e1e1e',
    }}>
      {/* Logo */}
      <div style={{ width: 34, height: 34, borderRadius: 10, background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <MdOutlineLocalBar size={18} color="#fff" />
      </div>

      {NAV_ITEMS.map(({ path, label, Icon }) => {
        const active = location.pathname === path
        const badge  = path === '/kitchen' && newOrdersBadge > 0
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            title={label}
            style={{
              position: 'relative', width: 50, height: 50, borderRadius: 12,
              border: 'none', background: active ? '#1D9E75' : 'transparent',
              color: active ? '#fff' : '#555', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 2, transition: 'all 0.15s',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#1a1a1a' }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
          >
            <Icon size={20} />
            <span style={{ fontSize: 8, fontWeight: 600, letterSpacing: '0.3px', color: active ? '#fff' : '#555' }}>
              {label.toUpperCase()}
            </span>
            {badge && (
              <div style={{
                position: 'absolute', top: 6, right: 6, width: 16, height: 16,
                borderRadius: '50%', background: '#E24B4A', color: '#fff',
                fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {newOrdersBadge}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}

// ── Bottom nav (mobile) ──────────────────────────────────────
function BottomNav() {
  const { newOrdersBadge } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: '#111', borderTop: '1px solid #1e1e1e',
      display: 'flex', zIndex: 200, height: 60,
    }}>
      {NAV_ITEMS.map(({ path, label, Icon }) => {
        const active = location.pathname === path
        const badge  = path === '/kitchen' && newOrdersBadge > 0
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            style={{
              flex: 1, border: 'none', background: 'none',
              color: active ? '#1D9E75' : '#555', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 3, position: 'relative', fontFamily: 'inherit',
            }}
          >
            <Icon size={20} />
            <span style={{ fontSize: 9, fontWeight: 600 }}>{label}</span>
            {badge && (
              <div style={{
                position: 'absolute', top: 8, right: '50%', marginRight: -22,
                width: 16, height: 16, borderRadius: '50%', background: '#E24B4A',
                color: '#fff', fontSize: 9, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {newOrdersBadge}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}

// ── Global toast ─────────────────────────────────────────────
function GlobalToast() {
  const { toast } = useApp()
  const navigate  = useNavigate()
  if (!toast) return null
  return (
    <div style={{
      position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
      background: '#1a1a1a', color: '#fff', borderRadius: 12,
      padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12,
      fontSize: 13, fontWeight: 600, zIndex: 9999,
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)', whiteSpace: 'nowrap',
    }}>
      <FiCheck size={15} color="#1D9E75" />
      {toast.msg}
      {toast.action && (
        <button
          onClick={() => navigate(toast.action.path)}
          style={{
            background: '#1D9E75', border: 'none', borderRadius: 6,
            padding: '4px 12px', color: '#fff', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          {toast.action.label} →
        </button>
      )}
    </div>
  )
}

// ── Breakpoint helper ────────────────────────────────────────
function useIsMobile() {
  const [mobile, setMobile] = useState(window.innerWidth < 768)
  useEffect(() => {
    const h = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return mobile
}

// ── Shell (needs to be inside AppProvider to use useApp) ─────
function Shell() {
  const isMobile = useIsMobile()

  return (
    <div style={{
      display: 'flex', height: '100vh',
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      background: '#f5f5f0', overflow: 'hidden',
    }}>
      {!isMobile && <Sidebar />}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', paddingBottom: isMobile ? 60 : 0 }}>
        <Routes>
          <Route path='/'          element={<POS />}       />
          <Route path='/dashboard' element={<DashBoard />} />
          <Route path='/kitchen'   element={<Kitchen />}   />
          <Route path='/reports'   element={<Reports />}   />
        </Routes>
      </div>

      {isMobile && <BottomNav />}
      <GlobalToast />
    </div>
  )
}

// ── App root ─────────────────────────────────────────────────
const App = () => {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}

export default App