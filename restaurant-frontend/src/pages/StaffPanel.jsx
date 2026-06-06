import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { ordersAPI, reservationsAPI } from '../services/api'

const STATUS_LABELS = {
  PENDING:     { label: 'Oczekujące',  color: '#D35400', bg: '#FFF4E0' },
  ACCEPTED:    { label: 'Przyjęte',    color: '#2E4A7A', bg: '#EEF2F8' },
  IN_DELIVERY: { label: 'W dostawie', color: '#7A2E7A', bg: '#F4E8F4' },
  DONE:        { label: 'Dostarczone', color: '#1A6B4A', bg: '#E8F4F0' },
  CANCELLED:   { label: 'Anulowane',  color: '#888',    bg: '#F0F0F0' },
}

const NEXT_STATUS = {
  PENDING:     'ACCEPTED',
  ACCEPTED:    'IN_DELIVERY',
  IN_DELIVERY: 'DONE',
}

function StatusBadge({ status }) {
  const s = STATUS_LABELS[status]
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: '4px 12px', borderRadius: '20px',
      fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

function StaffPanel() {
  const { isLoggedIn, user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [reservations, setReservations] = useState([])
  const [loadingRes, setLoadingRes] = useState(true)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (!isLoggedIn) return
    ordersAPI.getAll()
      .then(res => setOrders(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isLoggedIn])

  useEffect(() => {
    if (!isLoggedIn) return
    reservationsAPI.getAll()
      .then(res => setReservations(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoadingRes(false))
  }, [isLoggedIn])

  if (!isLoggedIn) {
    return (
      <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '24px' }}>
        <p style={{ fontSize: '40px' }}>🔒</p>
        <h2 style={{ color: '#2E4A7A' }}>Dostęp tylko dla pracowników</h2>
        <button onClick={() => navigate('/login')} style={{
          marginTop: '16px', padding: '10px 28px', background: '#2E4A7A',
          color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px',
        }}>
          Zaloguj się
        </button>
      </div>
    )
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus)
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
    } catch {
      alert('Błąd zmiany statusu')
    }
  }

  const filtered = filterStatus === 'ALL'
    ? orders
    : orders.filter(o => o.status === filterStatus)

  const counts = Object.keys(STATUS_LABELS).reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length
    return acc
  }, {})

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '4px' }}>Panel pracownika</h1>
      <p style={{ color: '#888', marginBottom: '20px', fontSize: '14px' }}>
        Zalogowany jako: {user?.name}
      </p>

      {/* Zakładki */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', borderBottom: '2px solid #e0e0e0' }}>
        {[
          { key: 'orders', label: `Zamówienia (${orders.length})` },
          { key: 'reservations', label: `Rezerwacje (${reservations.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 24px', border: 'none', background: 'none',
              cursor: 'pointer', fontSize: '15px',
              fontWeight: activeTab === tab.key ? '700' : '400',
              color: activeTab === tab.key ? '#2E4A7A' : '#888',
              borderBottom: activeTab === tab.key ? '3px solid #2E4A7A' : '3px solid transparent',
              marginBottom: '-2px',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── ZAMÓWIENIA ── */}
      {activeTab === 'orders' && (
        <>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
            {Object.entries(STATUS_LABELS).map(([key, val]) => (
              <div key={key} style={{
                background: val.bg, border: `1.5px solid ${val.color}`,
                borderRadius: '10px', padding: '10px 18px',
                textAlign: 'center', minWidth: '100px',
              }}>
                <p style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: val.color }}>
                  {counts[key] || 0}
                </p>
                <p style={{ margin: 0, fontSize: '11px', color: val.color }}>{val.label}</p>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setFilterStatus('ALL')}
              style={{
                padding: '7px 16px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                border: '1.5px solid #2E4A7A',
                background: filterStatus === 'ALL' ? '#2E4A7A' : 'white',
                color: filterStatus === 'ALL' ? 'white' : '#2E4A7A',
                fontWeight: '500',
              }}
            >
              Wszystkie ({orders.length})
            </button>
            {Object.entries(STATUS_LABELS).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                style={{
                  padding: '7px 16px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                  border: `1.5px solid ${val.color}`,
                  background: filterStatus === key ? val.color : 'white',
                  color: filterStatus === key ? 'white' : val.color,
                  fontWeight: '500',
                }}
              >
                {val.label} ({counts[key] || 0})
              </button>
            ))}
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Ładowanie zamówień...</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '40px' }}>
              Brak zamówień w tej kategorii
            </p>
          ) : (
            filtered.map(order => (
              <div key={order.id} style={{
                border: '1px solid #e0e0e0', borderRadius: '12px',
                marginBottom: '12px', overflow: 'hidden', background: 'white',
              }}>
                <div
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '16px 20px', cursor: 'pointer', gap: '12px', flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontWeight: '700', color: '#2E4A7A', fontSize: '16px' }}>
                      #{order.id}
                    </span>
                    <div>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '14px' }}>
                        {order.user_email || order.customer || 'Klient'}
                      </p>
                      <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>{order.created_at}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <StatusBadge status={order.status} />
                    <span style={{ fontWeight: '700', color: '#1a1a2e' }}>{order.total_price} zł</span>
                    <span style={{ color: '#888', fontSize: '18px' }}>
                      {expandedId === order.id ? '▲' : '▼'}
                    </span>
                  </div>
                </div>

                {expandedId === order.id && (
                  <div style={{ borderTop: '1px solid #f0f0f0', padding: '16px 20px', background: '#FAFAFA' }}>
                    <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#555' }}>
                      📍 {order.address}
                    </p>
                    <div style={{ marginBottom: '16px' }}>
                      {order.items?.map((item, i) => (
                        <div key={i} style={{
                          display: 'flex', justifyContent: 'space-between',
                          padding: '6px 0', borderBottom: '1px solid #eee', fontSize: '14px',
                        }}>
                          <span>{item.name || item.menu_item} x{item.quantity}</span>
                          <span style={{ color: '#555' }}>
                            {(parseFloat(item.unit_price) * item.quantity).toFixed(2)} zł
                          </span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {NEXT_STATUS[order.status] && (
                        <button
                          onClick={() => handleStatusChange(order.id, NEXT_STATUS[order.status])}
                          style={{
                            padding: '9px 20px', background: '#1A6B4A', color: 'white',
                            border: 'none', borderRadius: '8px', cursor: 'pointer',
                            fontSize: '13px', fontWeight: '600',
                          }}
                        >
                          ✓ {STATUS_LABELS[NEXT_STATUS[order.status]].label}
                        </button>
                      )}
                      {order.status !== 'DONE' && order.status !== 'CANCELLED' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'CANCELLED')}
                          style={{
                            padding: '9px 20px', background: 'white', color: '#E24B4A',
                            border: '1.5px solid #E24B4A', borderRadius: '8px',
                            cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                          }}
                        >
                          ✕ Anuluj
                        </button>
                      )}
                      {(order.status === 'DONE' || order.status === 'CANCELLED') && (
                        <p style={{ color: '#888', fontSize: '13px', margin: 0, paddingTop: '8px' }}>
                          Zamówienie zakończone – brak dostępnych akcji
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      {/* ── REZERWACJE ── */}
      {activeTab === 'reservations' && (
        <div>
          <h2 style={{ color: '#2E4A7A', marginBottom: '20px', fontSize: '18px' }}>
            Rezerwacje stolików
          </h2>

          {loadingRes ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Ładowanie...</p>
          ) : reservations.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Brak rezerwacji</p>
          ) : (
            reservations.map(r => (
              <div key={r.id} style={{
                border: '1px solid #e0e0e0', borderRadius: '12px',
                padding: '16px 20px', marginBottom: '10px', background: 'white',
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', flexWrap: 'wrap', gap: '12px',
              }}>
                <div>
                  <p style={{ margin: 0, fontWeight: '600', color: '#1a1a2e' }}>
                    {r.user_email}
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#888' }}>
                    📅 {r.date} o {r.time} · {r.seats} {r.seats === 1 ? 'osoba' : r.seats < 5 ? 'osoby' : 'osób'}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    padding: '4px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                    background: r.status === 'CONFIRMED' ? '#E8F4F0' : r.status === 'CANCELLED' ? '#F0F0F0' : '#FFF4E0',
                    color: r.status === 'CONFIRMED' ? '#1A6B4A' : r.status === 'CANCELLED' ? '#888' : '#D35400',
                  }}>
                    {r.status === 'CONFIRMED' ? 'Potwierdzona' : r.status === 'CANCELLED' ? 'Anulowana' : 'Oczekująca'}
                  </span>
                  {r.status === 'PENDING' && (
                    <>
                      <button
                        onClick={async () => {
                          await reservationsAPI.updateStatus(r.id, 'CONFIRMED')
                          setReservations(prev => prev.map(x => x.id === r.id ? { ...x, status: 'CONFIRMED' } : x))
                        }}
                        style={{
                          padding: '6px 14px', background: '#1A6B4A', color: 'white',
                          border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                        }}
                      >
                        ✓ Potwierdź
                      </button>
                      <button
                        onClick={async () => {
                          await reservationsAPI.updateStatus(r.id, 'CANCELLED')
                          setReservations(prev => prev.map(x => x.id === r.id ? { ...x, status: 'CANCELLED' } : x))
                        }}
                        style={{
                          padding: '6px 14px', background: 'white', color: '#E24B4A',
                          border: '1.5px solid #E24B4A', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                        }}
                      >
                        ✕ Anuluj
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default StaffPanel