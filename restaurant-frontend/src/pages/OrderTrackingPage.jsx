import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { ordersAPI } from '../services/api'
import DeliveryMap from '../components/DeliveryMap'

const STATUS_STEPS = [
  { key: 'PENDING',     label: 'Przyjęte',        icon: '📋', desc: 'Zamówienie zostało złożone i oczekuje na potwierdzenie.' },
  { key: 'ACCEPTED',    label: 'W przygotowaniu',  icon: '👨‍🍳', desc: 'Kuchnia przygotowuje Twoje zamówienie.' },
  { key: 'IN_DELIVERY', label: 'W drodze',         icon: '🛵', desc: 'Kurier jest w drodze do Ciebie!' },
  { key: 'DONE',        label: 'Dostarczone',      icon: '✅', desc: 'Zamówienie zostało dostarczone. Smacznego!' },
]

const statusConfig = {
  PENDING:     { color: '#D35400', bg: '#FFF4E0', label: 'Oczekujące' },
  ACCEPTED:    { color: '#2E4A7A', bg: '#EEF2F8', label: 'W przygotowaniu' },
  IN_DELIVERY: { color: '#7A2E7A', bg: '#F4E8F4', label: 'W drodze' },
  DONE:        { color: '#1A6B4A', bg: '#E8F4F0', label: 'Dostarczone' },
  CANCELLED:   { color: '#888',    bg: '#F0F0F0', label: 'Anulowane' },
}

function StatusStepper({ status }) {
  const currentIndex = STATUS_STEPS.findIndex(s => s.key === status)

  return (
    <div style={{ margin: '24px 0' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' }}>
        <div style={{
          position: 'absolute', top: '20px', left: '10%', right: '10%',
          height: '3px', background: '#e0e0e0', zIndex: 0,
        }} />
        <div style={{
          position: 'absolute', top: '20px', left: '10%',
          width: `${(currentIndex / (STATUS_STEPS.length - 1)) * 80}%`,
          height: '3px', background: '#1A6B4A', zIndex: 1, transition: 'width 0.5s ease',
        }} />

        {STATUS_STEPS.map((step, i) => {
          const done = i < currentIndex
          const active = i === currentIndex
          return (
            <div key={step.key} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              flex: 1, position: 'relative', zIndex: 2,
            }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                background: done ? '#1A6B4A' : active ? '#2E4A7A' : '#e0e0e0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '20px',
                border: active ? '3px solid #2E4A7A' : '3px solid transparent',
                boxShadow: active ? '0 0 0 4px #EEF2F8' : 'none',
                transition: 'all 0.3s',
              }}>
                {done ? '✓' : step.icon}
              </div>
              <p style={{
                margin: '8px 0 0', fontSize: '11px',
                fontWeight: active ? '700' : '400',
                color: active ? '#2E4A7A' : done ? '#1A6B4A' : '#aaa',
                textAlign: 'center',
              }}>
                {step.label}
              </p>
            </div>
          )
        })}
      </div>

      <div style={{
        marginTop: '24px', padding: '14px 18px',
        background: '#EEF2F8', borderRadius: '10px',
        borderLeft: '4px solid #2E4A7A',
      }}>
        <p style={{ margin: 0, color: '#2E4A7A', fontSize: '14px', fontWeight: '500' }}>
          {STATUS_STEPS[currentIndex]?.desc}
        </p>
      </div>
    </div>
  )
}

function OrderCard({ order, expanded, onToggle }) {
  const s = statusConfig[order.status] || statusConfig['PENDING']

  return (
    <div style={{
      border: '1px solid #e0e0e0', borderRadius: '14px',
      marginBottom: '16px', overflow: 'hidden', background: 'white',
      boxShadow: expanded ? '0 4px 16px rgba(0,0,0,0.08)' : '0 2px 6px rgba(0,0,0,0.04)',
      transition: 'box-shadow 0.2s',
    }}>
      <div
        onClick={onToggle}
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', cursor: 'pointer', flexWrap: 'wrap', gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontWeight: '700', color: '#2E4A7A', fontSize: '17px' }}>
            #{order.id}
          </span>
          <div>
            <p style={{ margin: 0, fontSize: '13px', color: '#888' }}>{order.created_at}</p>
            <p style={{ margin: '2px 0 0', fontWeight: '600', color: '#1a1a2e', fontSize: '15px' }}>
              {order.total_price} zł
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            background: s.bg, color: s.color,
            padding: '5px 14px', borderRadius: '20px',
            fontSize: '12px', fontWeight: '600',
          }}>
            {s.label}
          </span>
          <span style={{ color: '#aaa', fontSize: '18px' }}>
            {expanded ? '▲' : '▼'}
          </span>
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: '1px solid #f0f0f0', padding: '20px' }}>

          {order.status !== 'DONE' && order.status !== 'CANCELLED' && (
            <StatusStepper status={order.status} />
          )}

          {order.status === 'IN_DELIVERY' && (
            <div style={{ marginBottom: '16px' }}>
              <p style={{ margin: '0 0 10px', fontWeight: '600', color: '#2E4A7A', fontSize: '14px' }}>
                Trasa dostawy:
              </p>
              <DeliveryMap clientAddress={order.address} />
            </div>
          )}

          <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#666' }}>
            📍 {order.address}
          </p>

          <div style={{ marginBottom: '4px' }}>
            {order.items?.map((item, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '8px 0', borderBottom: '1px solid #f5f5f5', fontSize: '14px',
              }}>
                <span style={{ color: '#333' }}>
                  {item.name || item.menu_item} <span style={{ color: '#aaa' }}>x{item.quantity}</span>
                </span>
                <span style={{ fontWeight: '600', color: '#2E4A7A' }}>
                  {(parseFloat(item.unit_price) * item.quantity).toFixed(2)} zł
                </span>
              </div>
            ))}
          </div>

          <div style={{
            display: 'flex', justifyContent: 'flex-end',
            marginTop: '12px', paddingTop: '10px',
            borderTop: '2px solid #2E4A7A',
          }}>
            <span style={{ fontWeight: '700', fontSize: '16px', color: '#1a1a2e' }}>
              Łącznie: {order.total_price} zł
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function OrderTrackingPage() {
  const { isLoggedIn } = useAuth()
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    if (!isLoggedIn) return
    ordersAPI.getAll()
    .then(res => {
      const data = res.data.results || res.data
      setOrders(Array.isArray(data) ? data : [])
      if (data.length > 0) setExpandedId(data[0].id)
    })
      .catch(() => {})
      .finally(() => setLoadingOrders(false))
  }, [isLoggedIn])

  if (!isLoggedIn) {
    return (
      <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '24px' }}>
        <p style={{ fontSize: '48px' }}>🔒</p>
        <h2 style={{ color: '#2E4A7A' }}>Zaloguj się, aby zobaczyć zamówienia</h2>
      </div>
    )
  }

  const activeOrders = orders.filter(o => o.status !== 'DONE' && o.status !== 'CANCELLED')
  const pastOrders = orders.filter(o => o.status === 'DONE' || o.status === 'CANCELLED')
  const displayed = filter === 'ACTIVE' ? activeOrders : filter === 'PAST' ? pastOrders : orders

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '4px' }}>Moje zamówienia</h1>
      <p style={{ color: '#888', marginBottom: '24px', fontSize: '14px' }}>
        Śledź status swoich zamówień w czasie rzeczywistym
      </p>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[
          { key: 'ALL',    label: `Wszystkie (${orders.length})` },
          { key: 'ACTIVE', label: `Aktywne (${activeOrders.length})` },
          { key: 'PAST',   label: `Historia (${pastOrders.length})` },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '8px 18px', borderRadius: '20px', fontSize: '13px',
              cursor: 'pointer', fontWeight: '500',
              border: '1.5px solid #2E4A7A',
              background: filter === f.key ? '#2E4A7A' : 'white',
              color: filter === f.key ? 'white' : '#2E4A7A',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loadingOrders ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>
          <p>Ładowanie zamówień...</p>
        </div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#aaa' }}>
          <p style={{ fontSize: '40px' }}>📦</p>
          <p>Brak zamówień w tej kategorii</p>
        </div>
      ) : (
        displayed.map(order => (
          <OrderCard
            key={order.id}
            order={order}
            expanded={expandedId === order.id}
            onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
          />
        ))
      )}
    </div>
  )
}

export default OrderTrackingPage