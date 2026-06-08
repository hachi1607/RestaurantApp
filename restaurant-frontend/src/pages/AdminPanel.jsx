import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { ordersAPI, usersAPI, menuAPI } from '../services/api'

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
  const [menuItems, setMenuItems] = useState([])
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [staff, setStaff] = useState([])
  const [loadingStaff, setLoadingStaff] = useState(true)
  const [editingItem, setEditingItem] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category_name: '', is_available: true })
  const [showAddForm, setShowAddForm] = useState(false)
  const [showAddStaff, setShowAddStaff] = useState(false)
  const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '', role: 'STAFF' })
  const [staffError, setStaffError] = useState('')

  // Raporty z prawdziwych zamówień
  const [orders, setOrders] = useState([])
  const [loadingReports, setLoadingReports] = useState(true)

  useEffect(() => {
    ordersAPI.getAllPages()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoadingReports(false))
  }, [])

  useEffect(() => {
    usersAPI.getStaff()
      .then(res => {
        const data = res.data.results || res.data
        setStaff(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => setLoadingStaff(false))
  }, [])

  useEffect(() => {
    menuAPI.getAll()
      .then(res => {
        const data = res.data.results || res.data
        setMenuItems(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => setLoadingMenu(false))
  }, [])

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

  // Statystyki: obrót liczymy z zamówień nie-anulowanych
  const paidOrders = orders.filter(o => o.status !== 'CANCELLED')
  const totalRevenue = paidOrders.reduce((s, o) => s + parseFloat(o.total_price || 0), 0)
  const totalOrders = paidOrders.length

  // Przychód dzienny – ostatnie 7 dni (po dacie z created_at)
  const WEEKDAYS = ['Niedz.', 'Pon.', 'Wt.', 'Śr.', 'Czw.', 'Pt.', 'Sob.']
  const today = new Date()
  const dailySales = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const key = d.toISOString().split('T')[0]
    const dayOrders = paidOrders.filter(o => (o.created_at || '').slice(0, 10) === key)
    return {
      key,
      label: WEEKDAYS[d.getDay()],
      revenue: dayOrders.reduce((s, o) => s + parseFloat(o.total_price || 0), 0),
      orders: dayOrders.length,
    }
  })
  const maxRevenue = Math.max(1, ...dailySales.map(d => d.revenue)) // min 1 = brak dzielenia przez zero

  const menuErrMsg = (err) => {
    const data = err.response?.data
    return data ? Object.values(data).flat().join(' ') : 'Operacja nie powiodła się.'
  }

  const toggleAvailable = async (item) => {
    try {
      const res = await menuAPI.update(item.id, { is_available: !item.is_available })
      setMenuItems(prev => prev.map(i => i.id === item.id ? res.data : i))
    } catch (err) {
      alert(menuErrMsg(err))
    }
  }

  const deleteItem = async (id) => {
    if (!window.confirm('Usunąć to danie?')) return
    try {
      await menuAPI.remove(id)
      setMenuItems(prev => prev.filter(i => i.id !== id))
    } catch (err) {
      alert(err.response?.data?.detail || menuErrMsg(err))
    }
  }

  const saveEdit = async () => {
    try {
      const res = await menuAPI.update(editingItem.id, {
        name: editingItem.name,
        description: editingItem.description || '',
        price: editingItem.price,
        category_name: editingItem.category_name,
        is_available: editingItem.is_available,
      })
      setMenuItems(prev => prev.map(i => i.id === editingItem.id ? res.data : i))
      setEditingItem(null)
    } catch (err) {
      alert(menuErrMsg(err))
    }
  }

  const addItem = async () => {
    setMenuError('')
    if (!newItem.name || !newItem.price || !newItem.category_name) {
      setMenuError('Podaj nazwę, cenę i kategorię.')
      return
    }
    try {
      const res = await menuAPI.create({
        name: newItem.name,
        description: newItem.description || '',
        price: newItem.price,
        category_name: newItem.category_name,
        is_available: true,
      })
      setMenuItems(prev => [...prev, res.data])
      setNewItem({ name: '', description: '', price: '', category_name: '', is_available: true })
      setShowAddForm(false)
    } catch (err) {
      setMenuError(menuErrMsg(err))
    }
  }

  const toggleStaffActive = async (s) => {
    try {
      const res = await usersAPI.setActive(s.id, !s.is_active)
      setStaff(prev => prev.map(x => x.id === s.id ? { ...x, is_active: res.data.is_active } : x))
    } catch (err) {
      alert(err.response?.data?.error || 'Nie udało się zmienić statusu')
    }
  }

  const addStaff = async () => {
    setStaffError('')
    if (!newStaff.name || !newStaff.email || !newStaff.password) {
      setStaffError('Wypełnij imię, email i hasło.')
      return
    }
    try {
      const res = await usersAPI.createStaff(newStaff)
      setStaff(prev => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)))
      setNewStaff({ name: '', email: '', password: '', role: 'STAFF' })
      setShowAddStaff(false)
    } catch (err) {
      const data = err.response?.data
      setStaffError(data ? Object.values(data).flat().join(' ') : 'Nie udało się dodać pracownika.')
    }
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
            <StatCard label="Przychód łącznie" value={`${totalRevenue.toLocaleString()} zł`} />
            <StatCard label="Zamówień łącznie" value={totalOrders} color="#1A6B4A" />
            <StatCard label="Śr. wartość zamówienia" value={`${totalOrders ? (totalRevenue / totalOrders).toFixed(0) : 0} zł`} color="#D35400" />
            <StatCard label="Aktywnych pracowników" value={staff.filter(s => s.is_active).length} color="#7A2E7A" />
          </div>

          <h2 style={{ color: '#2E4A7A', marginBottom: '16px', fontSize: '18px' }}>
            Przychód dzienny – ostatnie 7 dni
          </h2>

          {loadingReports ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Ładowanie raportów...</p>
          ) : (
            <div style={{ background: 'white', border: '1px solid #e0e0e0', borderRadius: '12px', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '200px' }}>
                {dailySales.map(day => (
                  <div key={day.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '11px', color: '#2E4A7A', fontWeight: '600' }}>
                      {day.revenue.toFixed(0)} zł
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
          )}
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
              {menuError && (
                <div style={{
                  background: '#FEECEC', color: '#C0392B', padding: '10px 14px',
                  borderRadius: '8px', marginBottom: '14px', fontSize: '13px', border: '1px solid #F5C1C1',
                }}>
                  {menuError}
                </div>
              )}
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
          {loadingMenu ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Ładowanie menu...</p>
          ) : menuItems.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>Brak dań w menu.</p>
          ) : (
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
                        onClick={() => toggleAvailable(item)}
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
          )}
        </div>
      )}

      {/* ── PRACOWNICY ── */}
      {activeTab === 'Pracownicy' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: '#2E4A7A', margin: 0, fontSize: '18px' }}>Zarządzanie pracownikami</h2>
            <button
              onClick={() => { setShowAddStaff(!showAddStaff); setStaffError('') }}
              style={{
                padding: '9px 20px', background: '#1A6B4A', color: 'white',
                border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
              }}
            >
              + Dodaj pracownika
            </button>
          </div>

          {/* Formularz dodawania pracownika */}
          {showAddStaff && (
            <div style={{
              background: '#EEF2F8', borderRadius: '12px', padding: '20px',
              marginBottom: '20px', border: '1.5px solid #2E4A7A',
            }}>
              <h3 style={{ margin: '0 0 16px', color: '#2E4A7A', fontSize: '15px' }}>Nowy pracownik</h3>

              {staffError && (
                <div style={{
                  background: '#FEECEC', color: '#C0392B', padding: '10px 14px',
                  borderRadius: '8px', marginBottom: '14px', fontSize: '13px', border: '1px solid #F5C1C1',
                }}>
                  {staffError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '500' }}>Imię i nazwisko</label>
                  <input
                    value={newStaff.name}
                    onChange={e => setNewStaff(p => ({ ...p, name: e.target.value }))}
                    placeholder="Jan Kowalski"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '500' }}>Email</label>
                  <input
                    type="email"
                    value={newStaff.email}
                    onChange={e => setNewStaff(p => ({ ...p, email: e.target.value }))}
                    placeholder="jan@restaurant.pl"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '500' }}>Hasło</label>
                  <input
                    type="password"
                    value={newStaff.password}
                    onChange={e => setNewStaff(p => ({ ...p, password: e.target.value }))}
                    placeholder="min. 8 znaków"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '500' }}>Rola</label>
                  <select
                    value={newStaff.role}
                    onChange={e => setNewStaff(p => ({ ...p, role: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value="STAFF">Pracownik (STAFF)</option>
                    <option value="ADMIN">Administrator (ADMIN)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button onClick={addStaff} style={{
                  padding: '9px 20px', background: '#1A6B4A', color: 'white',
                  border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                }}>
                  Zapisz
                </button>
                <button onClick={() => { setShowAddStaff(false); setStaffError('') }} style={{
                  padding: '9px 20px', background: 'white', color: '#888',
                  border: '1.5px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                }}>
                  Anuluj
                </button>
              </div>
            </div>
          )}

          {loadingStaff ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Ładowanie pracowników...</p>
          ) : staff.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>Brak pracowników do wyświetlenia.</p>
          ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {staff.map(s => (
              <div key={s.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 20px', border: '1px solid #e0e0e0',
                borderRadius: '10px', background: 'white', flexWrap: 'wrap', gap: '12px',
                opacity: s.is_active ? 1 : 0.6,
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
                    onClick={() => toggleStaffActive(s)}
                    style={{
                      padding: '7px 16px', borderRadius: '8px', fontSize: '13px',
                      cursor: 'pointer', border: 'none', fontWeight: '600',
                      background: s.is_active ? '#FEECEC' : '#E8F4F0',
                      color: s.is_active ? '#E24B4A' : '#1A6B4A',
                    }}
                  >
                    {s.is_active ? 'Dezaktywuj' : 'Aktywuj'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminPanel
