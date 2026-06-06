import { useState, useEffect } from 'react'
import { useCart } from '../hooks/useCart'
import { menuAPI } from '../services/api'

function MenuPage() {
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeCategory, setActiveCategory] = useState('Wszystkie')
  const { addToCart } = useCart()

  useEffect(() => {
    menuAPI.getAll()
    .then(res => setMenuItems(res.data.results || res.data))
      .catch(() => setError('Nie udało się załadować menu'))
      .finally(() => setLoading(false))
  }, [])

  const categories = ['Wszystkie', ...new Set(menuItems.map(item => item.category_name))]
  const filtered = activeCategory === 'Wszystkie'
    ? menuItems
    : menuItems.filter(item => item.category_name === activeCategory)

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#888' }}>
      <p style={{ fontSize: '32px' }}>⏳</p>
      <p>Ładowanie menu...</p>
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#E24B4A' }}>
      <p style={{ fontSize: '32px' }}>⚠️</p>
      <p>{error}</p>
    </div>
  )

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '8px' }}>Nasze menu</h1>
      <p style={{ color: '#888', marginBottom: '24px' }}>Wybierz kategorię i dodaj dania do koszyka</p>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} style={{
            padding: '8px 18px', borderRadius: '20px', border: '1.5px solid #2E4A7A',
            background: activeCategory === cat ? '#2E4A7A' : 'white',
            color: activeCategory === cat ? 'white' : '#2E4A7A',
            cursor: 'pointer', fontWeight: '500', fontSize: '14px',
          }}>
            {cat}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
        {filtered.map(item => (
          <div key={item.id} style={{
            border: '1px solid #e0e0e0', borderRadius: '12px', padding: '20px',
            background: item.is_available ? 'white' : '#f9f9f9',
            opacity: item.is_available ? 1 : 0.6,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 style={{ margin: '0 0 6px 0', color: '#1a1a2e', fontSize: '16px' }}>{item.name}</h3>
              <span style={{
                background: '#EEF2F8', color: '#2E4A7A', fontWeight: '700',
                padding: '4px 10px', borderRadius: '8px', fontSize: '14px', whiteSpace: 'nowrap',
              }}>
                {item.price} zł
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <span style={{ fontSize: '12px', color: item.is_available ? '#1A6B4A' : '#999', fontWeight: '500' }}>
                {item.is_available ? '✔ Dostępne' : '✖ Niedostępne'}
              </span>
              <button
                disabled={!item.is_available}
                onClick={() => addToCart(item)}
                style={{
                  padding: '8px 16px',
                  background: item.is_available ? '#2E4A7A' : '#ccc',
                  color: 'white', border: 'none', borderRadius: '8px',
                  cursor: item.is_available ? 'pointer' : 'not-allowed',
                  fontSize: '13px', fontWeight: '500',
                }}
              >
                + Dodaj do koszyka
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MenuPage