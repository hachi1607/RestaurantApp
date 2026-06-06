import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { mockMenu } from '../services/mockData'

const mockStaff = [
  { id: 1, name: 'Anna Kelnerka', email: 'anna@restaurant.pl', role: 'STAFF', active: true },
  { id: 2, name: 'Tomasz Kucharz', email: 'tomasz@restaurant.pl', role: 'STAFF', active: true },
  { id: 3, name: 'Karol Admin', email: 'karol@restaurant.pl', role: 'ADMIN', active: true },
]

const mockSales = [
  { label: 'Poniedziałek', orders: 12, revenue: 548 },
  { label: 'Wtorek',       orders: 18, revenue: 742 },
  { label: 'Środa',        orders: 15, revenue: 631 },
  { label: 'Czwartek',     orders: 22, revenue: 914 },
  { label: 'Piątek',       orders: 35, revenue: 1480 },
  { label: 'Sobota',       orders: 41, revenue: 1762 },
  { label: 'Niedziela',    orders: 29, revenue: 1205 },
]

const TABS = ['Raporty', 'Menu', 'Pracownicy']

function StatCard({ label, value, color = '#2E4A7A' }) {
  return (
    <div style={{
      background: '#EEF2F8',
      borderRadius: '12px',
      padding: '16px 20px',
      minWidth: '140px',
      flex: 1,
    }}>
      <p style={{ margin: 0, fontSize: '13px', color: '#888' }}>{label}</p>
      <p style={{ margin: '6px 0 0', fontSize: '26px', fontWeight: '700', color }}>{value}</p>
    </div>
  )
}

function AdminPanel() {
  const { isLoggedIn, user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Raporty')
  const [menuItems, setMenuItems] = useState(mockMenu)
  const [staff, setStaff] = useState(mockStaff)
  const [editingItem, setEditingItem] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category_name: '', is_available: true })
  const [showAddForm, setShowAddForm] = useState(false)

  if (!isLoggedIn) {
    return (
      <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '24px' }}>
        <p style={{ fontSize: '40px' }}>🔒</p>
        <h2 style={{ color: '#2E4A7A' }}>Dostęp tylko dla administratorów</h2>
        <button onClick={() => navigate('/login')} style={{
          marginTop: '16px', padding: '10px 28px', background: '#2E4A7A',
          color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px',
        }}>
          Zaloguj się
        </button>
      </div>
    )
  }

  const totalRevenue = mockSales.reduce((s, d) => s + d.revenue, 0)
  const totalOrders = mockSales.reduce((s, d) => s + d.orders, 0)
  const maxRevenue = Math.max(...mockSales.map(d => d.revenue))

  const toggleAvailable = (id) => {
    setMenuItems(prev => prev.map(i => i.id === id ? { ...i, is_available: !i.is_available } : i))
  }

  const deleteItem = (id) => {
    setMenuItems(prev => prev.filter(i => i.id !== id))
  }

  const saveEdit = () => {
    setMenuItems(prev => prev.map(i => i.id === editingItem.id ? editingItem : i))
    setEditingItem(null)
  }

  const addItem = () => {
    if (!newItem.name || !newItem.price) return
    setMenuItems(prev => [...prev, { ...newItem, id: Date.now(), price: newItem.price }])
    setNewItem({ name: '', description: '', price: '', category_name: '', is_available: true })
    setShowAddForm(false)
  }

  const toggleStaffActive = (id) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s))
  }

  const inputStyle = {
    width: '100%', padding: '8px 12px', border: '1.5px solid #ddd',
    borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '4px' }}>Panel administratora</h1>
      <p style={{ color: '#888', marginBottom: '24px', fontSize: '14px' }}>
        Zalogowany jako: {user?.name}
      </p>

      {/* Zakładki */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', borderBottom: '2px solid #e0e0e0' }}>
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 24px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: activeTab === tab ? '700' : '400',
              color: activeTab === tab ? '#2E4A7A' : '#888',
              borderBottom: activeTab === tab ? '3px solid #2E4A7A' : '3px solid transparent',
              marginBottom: '-2px',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── RAPORTY ── */}
      {activeTab === 'Raporty' && (
        <div>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
            <StatCard label="Przychód (7 dni)" value={`${totalRevenue.toLocaleString()} zł`} />
            <StatCard label="Zamówienia (7 dni)" value={totalOrders} color="#1A6B4A" />
            <StatCard label="Śr. wartość zamówienia" value={`${(totalRevenue / totalOrders).toFixed(0)} zł`} color="#D35400" />
            <StatCard label="Aktywnych pracowników" value={staff.filter(s => s.active).length} color="#7A2E7A" />
          </div>

          <h2 style={{ color: '#2E4A7A', marginBottom: '16px', fontSize: '18px' }}>
            Przychód dzienny – ostatnie 7 dni
          </h2>

          <div style={{ background: 'white', border: '1px solid #e0e0e0', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '200px' }}>
              {mockSales.map(day => (
                <div key={day.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '11px', color: '#2E4A7A', fontWeight: '600' }}>
                    {day.revenue} zł
                  </span>
                  <div style={{
                    width: '100%',
                    height: `${(day.revenue / maxRevenue) * 160}px`,
                    background: 'linear-gradient(to top, #2E4A7A, #5B7FBB)',
                    borderRadius: '6px 6px 0 0',
                    minHeight: '8px',
                  }} />
                  <span style={{ fontSize: '11px', color: '#888' }}>{day.label}</span>
                  <span style={{ fontSize: '10px', color: '#aaa' }}>{day.orders} zam.</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MENU ── */}
      {activeTab === 'Menu' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: '#2E4A7A', margin: 0, fontSize: '18px' }}>Zarządzanie menu</h2>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                padding: '9px 20px', background: '#1A6B4A', color: 'white',
                border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
              }}
            >
              + Dodaj danie
            </button>
          </div>

          {/* Formularz dodawania */}
          {showAddForm && (
            <div style={{
              background: '#EEF2F8', borderRadius: '12px', padding: '20px',
              marginBottom: '20px', border: '1.5px solid #2E4A7A',
            }}>
              <h3 style={{ margin: '0 0 16px', color: '#2E4A7A', fontSize: '15px' }}>Nowe danie</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { label: 'Nazwa', key: 'name', placeholder: 'Pizza Margherita' },
                  { label: 'Cena (zł)', key: 'price', placeholder: '32.00' },
                  { label: 'Kategoria', key: 'category_name', placeholder: 'Pizza' },
                  { label: 'Opis', key: 'description', placeholder: 'Krótki opis dania' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '500' }}>{f.label}</label>
                    <input
                      value={newItem[f.key]}
                      onChange={e => setNewItem(prev => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button onClick={addItem} style={{
                  padding: '9px 20px', background: '#1A6B4A', color: 'white',
                  border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                }}>
                  Zapisz
                </button>
                <button onClick={() => setShowAddForm(false)} style={{
                  padding: '9px 20px', background: 'white', color: '#888',
                  border: '1.5px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                }}>
                  Anuluj
                </button>
              </div>
            </div>
          )}

          {/* Lista dań */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {menuItems.map(item => (
              <div key={item.id} style={{
                border: '1px solid #e0e0e0', borderRadius: '10px',
                padding: '14px 18px', background: 'white',
              }}>
                {editingItem?.id === item.id ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {[
                      { label: 'Nazwa', key: 'name' },
                      { label: 'Cena', key: 'price' },
                      { label: 'Kategoria', key: 'category_name' },
                      { label: 'Opis', key: 'description' },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={{ fontSize: '12px', color: '#888' }}>{f.label}</label>
                        <input
                          value={editingItem[f.key] || ''}
                          onChange={e => setEditingItem(prev => ({ ...prev, [f.key]: e.target.value }))}
                          style={inputStyle}
                        />
                      </div>
                    ))}
                    <div style={{ gridColumn: '1/-1', display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button onClick={saveEdit} style={{
                        padding: '8px 18px', background: '#1A6B4A', color: 'white',
                        border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
                      }}>Zapisz</button>
                      <button onClick={() => setEditingItem(null)} style={{
                        padding: '8px 18px', background: 'white', color: '#888',
                        border: '1.5px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
                      }}>Anuluj</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: '600', color: '#1a1a2e' }}>{item.name}</span>
                      <span style={{ marginLeft: '10px', fontSize: '12px', color: '#888' }}>{item.category_name}</span>
                      <span style={{ marginLeft: '10px', fontWeight: '700', color: '#2E4A7A' }}>{item.price} zł</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        onClick={() => toggleAvailable(item.id)}
                        style={{
                          padding: '6px 14px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
                          border: 'none', fontWeight: '600',
                          background: item.is_available ? '#E8F4F0' : '#F0F0F0',
                          color: item.is_available ? '#1A6B4A' : '#888',
                        }}
                      >
                        {item.is_available ? '✔ Dostępne' : '✖ Niedostępne'}
                      </button>
                      <button onClick={() => setEditingItem(item)} style={{
                        padding: '6px 14px', background: '#EEF2F8', color: '#2E4A7A',
                        border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                      }}>Edytuj</button>
                      <button onClick={() => deleteItem(item.id)} style={{
                        padding: '6px 14px', background: '#FEECEC', color: '#E24B4A',
                        border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                      }}>Usuń</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PRACOWNICY ── */}
      {activeTab === 'Pracownicy' && (
        <div>
          <h2 style={{ color: '#2E4A7A', marginBottom: '20px', fontSize: '18px' }}>Zarządzanie pracownikami</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {staff.map(s => (
              <div key={s.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 20px', border: '1px solid #e0e0e0',
                borderRadius: '10px', background: 'white', flexWrap: 'wrap', gap: '12px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: '#EEF2F8', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontWeight: '700', color: '#2E4A7A', fontSize: '15px',
                  }}>
                    {s.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: '600', color: '#1a1a2e' }}>{s.name}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#888' }}>{s.email}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                    background: s.role === 'ADMIN' ? '#F4E8F4' : '#EEF2F8',
                    color: s.role === 'ADMIN' ? '#7A2E7A' : '#2E4A7A',
                  }}>
                    {s.role}
                  </span>
                  <button
                    onClick={() => toggleStaffActive(s.id)}
                    style={{
                      padding: '7px 16px', borderRadius: '8px', fontSize: '13px',
                      cursor: 'pointer', border: 'none', fontWeight: '600',
                      background: s.active ? '#FEECEC' : '#E8F4F0',
                      color: s.active ? '#E24B4A' : '#1A6B4A',
                    }}
                  >
                    {s.active ? 'Dezaktywuj' : 'Aktywuj'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel