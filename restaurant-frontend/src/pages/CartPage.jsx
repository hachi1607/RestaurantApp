import { useCart } from '../hooks/useCart'
import { useNavigate } from 'react-router-dom'

function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart()

  const navigate = useNavigate()

  if (cartItems.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', padding: '24px', textAlign: 'center' }}>
        <p style={{ fontSize: '48px' }}>🛒</p>
        <h2 style={{ color: '#2E4A7A' }}>Koszyk jest pusty</h2>
        <p style={{ color: '#888' }}>Wróć do menu i dodaj coś pysznego!</p>
        <button
          onClick={() => navigate('/')}
          style={{
            marginTop: '16px',
            padding: '12px 28px',
            background: '#2E4A7A',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '15px',
          }}
        >
          Przejdź do menu
        </button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '24px' }}>Twój koszyk</h1>

      {cartItems.map(item => (
        <div key={item.id} style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px',
          marginBottom: '12px',
          border: '1px solid #e0e0e0',
          borderRadius: '10px',
          background: 'white',
        }}>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: '600', color: '#1a1a2e' }}>{item.name}</p>
            <p style={{ margin: '4px 0 0', color: '#888', fontSize: '13px' }}>
              {item.price} zł / szt.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
              style={qtyBtnStyle}>−</button>
            <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: '600' }}>
              {item.quantity}
            </span>
            <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
              style={qtyBtnStyle}>+</button>
          </div>

          <div style={{ minWidth: '80px', textAlign: 'right', fontWeight: '700', color: '#2E4A7A' }}>
            {(parseFloat(item.price) * item.quantity).toFixed(2)} zł
          </div>

          <button onClick={() => removeFromCart(item.id)}
            style={{ marginLeft: '16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#E24B4A' }}>
            ✕
          </button>
        </div>
      ))}

      <div style={{
        borderTop: '2px solid #2E4A7A',
        marginTop: '24px',
        paddingTop: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <button onClick={clearCart} style={{
          padding: '10px 20px',
          background: 'white',
          color: '#E24B4A',
          border: '1.5px solid #E24B4A',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
        }}>
          Wyczyść koszyk
        </button>

        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: '700', color: '#1a1a2e' }}>
            Suma: {totalPrice.toFixed(2)} zł
          </p>
          <button
            onClick={() => navigate('/order')}
            style={{
              padding: '12px 32px',
              background: '#1A6B4A',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: '600',
            }}
          >
            Złóż zamówienie
          </button>
        </div>
      </div>
    </div>
  )
}

const qtyBtnStyle = {
  width: '28px',
  height: '28px',
  border: '1.5px solid #2E4A7A',
  background: 'white',
  color: '#2E4A7A',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

export default CartPage