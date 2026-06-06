import { useState } from 'react'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { ordersAPI } from '../services/api'

const STEPS = ['Koszyk', 'Adres dostawy', 'Potwierdzenie']

function OrderPage() {
  const { cartItems, totalPrice, clearCart } = useCart()
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [address, setAddress] = useState({ street: '', city: '', zip: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const handleAddressChange = (e) => {
    setAddress(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleAddressSubmit = (e) => {
    e.preventDefault()
    setError('')
  
    if (!address.street.trim() || address.street.trim().length < 5) {
      setError('Podaj pełną nazwę ulicy i numer (min. 5 znaków)')
      return
    }
    if (!address.city.trim() || address.city.trim().length < 2) {
      setError('Podaj nazwę miasta')
      return
    }
    const zipRegex = /^\d{2}-\d{3}$/
    if (!zipRegex.test(address.zip.trim())) {
      setError('Kod pocztowy musi być w formacie XX-XXX (np. 00-001)')
      return
    }
  
    setStep(2)
  }

  const handlePlaceOrder = async () => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload = {
        items: cartItems.map(item => ({
          menu_item_id: item.id,
          quantity: item.quantity,
        })),
        address: `${address.street}, ${address.zip} ${address.city}`,
      }
      const res = await ordersAPI.create(payload)
      setOrderId(res.data.id)
      clearCart()
      setStep(3)
    } catch (err) {
      setError('Błąd składania zamówienia. Spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '1.5px solid #ddd',
    borderRadius: '8px',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  }

  // Sukces
  if (step === 3) {
    return (
      <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '24px' }}>
        <p style={{ fontSize: '52px' }}>🎉</p>
        <h2 style={{ color: '#1A6B4A' }}>Zamówienie złożone!</h2>
        <p style={{ color: '#555' }}>Numer zamówienia: <strong>#{orderId}</strong></p>
        <p style={{ color: '#888', fontSize: '14px' }}>
          Możesz śledzić status zamówienia w zakładce „Moje zamówienia".
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '24px' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '10px 24px',
              background: '#2E4A7A',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Wróć do menu
          </button>
          <button
            onClick={() => navigate('/orders')}
            style={{
              padding: '10px 24px',
              background: 'white',
              color: '#2E4A7A',
              border: '1.5px solid #2E4A7A',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Moje zamówienia
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>

      {/* Pasek kroków */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '36px' }}>
        {STEPS.map((label, i) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: i <= step ? '#2E4A7A' : '#e0e0e0',
                color: i <= step ? 'white' : '#999',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '14px',
              }}>
                {i < step ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '11px', color: i <= step ? '#2E4A7A' : '#999', fontWeight: i === step ? '600' : '400' }}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                width: '60px',
                height: '2px',
                background: i < step ? '#2E4A7A' : '#e0e0e0',
                marginBottom: '16px',
              }} />
            )}
          </div>
        ))}
      </div>

      {/* Krok 0 – Koszyk */}
      {step === 0 && (
        <div>
          <h2 style={{ color: '#2E4A7A', marginBottom: '20px' }}>Twoje zamówienie</h2>

          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ fontSize: '40px' }}>🛒</p>
              <p style={{ color: '#888' }}>Koszyk jest pusty</p>
              <button onClick={() => navigate('/')} style={{
                marginTop: '12px', padding: '10px 24px', background: '#2E4A7A',
                color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer',
              }}>
                Przejdź do menu
              </button>
            </div>
          ) : (
            <>
              {cartItems.map(item => (
                <div key={item.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  marginBottom: '8px',
                  border: '1px solid #e0e0e0',
                  borderRadius: '10px',
                  background: 'white',
                }}>
                  <span style={{ fontWeight: '500' }}>{item.name}</span>
                  <span style={{ color: '#888' }}>x{item.quantity}</span>
                  <span style={{ fontWeight: '700', color: '#2E4A7A' }}>
                    {(parseFloat(item.price) * item.quantity).toFixed(2)} zł
                  </span>
                </div>
              ))}

              <div style={{
                borderTop: '2px solid #2E4A7A',
                marginTop: '16px',
                paddingTop: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span style={{ fontSize: '18px', fontWeight: '700' }}>Suma:</span>
                <span style={{ fontSize: '20px', fontWeight: '700', color: '#2E4A7A' }}>
                  {totalPrice.toFixed(2)} zł
                </span>
              </div>

              <button
                onClick={() => setStep(1)}
                style={{
                  width: '100%',
                  marginTop: '24px',
                  padding: '13px',
                  background: '#2E4A7A',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Dalej → Adres dostawy
              </button>
            </>
          )}
        </div>
      )}

      {/* Krok 1 – Adres */}
      {step === 1 && (
        <div>
          <h2 style={{ color: '#2E4A7A', marginBottom: '20px' }}>Adres dostawy</h2>

          {error && (
            <div style={{
              background: '#FEECEC', color: '#C0392B', padding: '12px 16px',
              borderRadius: '8px', marginBottom: '16px', fontSize: '14px',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAddressSubmit}>
            {[
            { label: 'Ulica i numer', name: 'street', placeholder: 'ul. Kwiatowa 12/3', maxLength: 100 },
            { label: 'Miasto', name: 'city', placeholder: 'Warszawa', maxLength: 60 },
            { label: 'Kod pocztowy', name: 'zip', placeholder: '00-000', maxLength: 6 },
            ].map(field => (
            <div key={field.name} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
                {field.label}
                </label>
                <input
                type="text"
                name={field.name}
                value={address[field.name]}
                onChange={handleAddressChange}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#2E4A7A'}
                onBlur={e => e.target.style.borderColor = '#ddd'}
                />
            </div>
            ))}

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button type="button" onClick={() => setStep(0)} style={{
                flex: 1, padding: '12px', background: 'white', color: '#2E4A7A',
                border: '1.5px solid #2E4A7A', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
              }}>
                ← Wróć
              </button>
              <button type="submit" style={{
                flex: 2, padding: '12px', background: '#2E4A7A', color: 'white',
                border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600',
              }}>
                Dalej → Potwierdzenie
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Krok 2 – Potwierdzenie */}
      {step === 2 && (
        <div>
          <h2 style={{ color: '#2E4A7A', marginBottom: '20px' }}>Potwierdzenie zamówienia</h2>

          <div style={{ background: '#EEF2F8', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
            <p style={{ margin: '0 0 8px', fontWeight: '600', color: '#2E4A7A' }}>Adres dostawy:</p>
            <p style={{ margin: 0, color: '#333' }}>{address.street}, {address.zip} {address.city}</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            {cartItems.map(item => (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '10px 0', borderBottom: '1px solid #f0f0f0',
              }}>
                <span>{item.name} x{item.quantity}</span>
                <span style={{ fontWeight: '600' }}>
                  {(parseFloat(item.price) * item.quantity).toFixed(2)} zł
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span style={{ fontSize: '18px', fontWeight: '700' }}>Łącznie do zapłaty:</span>
            <span style={{ fontSize: '20px', fontWeight: '700', color: '#1A6B4A' }}>
              {totalPrice.toFixed(2)} zł
            </span>
          </div>

          {error && (
            <div style={{
              background: '#FEECEC', color: '#C0392B', padding: '12px 16px',
              borderRadius: '8px', marginBottom: '16px', fontSize: '14px',
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setStep(1)} style={{
              flex: 1, padding: '12px', background: 'white', color: '#2E4A7A',
              border: '1.5px solid #2E4A7A', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
            }}>
              ← Wróć
            </button>
            <button onClick={handlePlaceOrder} disabled={loading} style={{
              flex: 2, padding: '12px', background: loading ? '#aaa' : '#1A6B4A',
              color: 'white', border: 'none', borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '600',
            }}>
              {loading ? 'Składanie zamówienia...' : '✓ Złóż zamówienie'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderPage