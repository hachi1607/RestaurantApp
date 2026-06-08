import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'

function Navbar() {
  const { totalItems } = useCart()
  const { isLoggedIn, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const linkStyle = (path) => ({
    textDecoration: 'none',
    color: location.pathname === path ? '#2E4A7A' : '#555',
    fontWeight: location.pathname === path ? '700' : '400',
    fontSize: '14px',
    whiteSpace: 'nowrap',
  })

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 24px',
      borderBottom: '1.5px solid #e0e0e0',
      background: 'white',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      minWidth: 0,
    }}>
      <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
        <span style={{ fontSize: '18px', fontWeight: '700', color: '#2E4A7A' }}>
          🍕 RestaurantApp
        </span>
      </Link>

      <div style={{
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
        flexWrap: 'nowrap',
        minWidth: 0,
        overflow: 'visible',
      }}>
        <Link to="/menu" style={linkStyle('/menu')}>Menu</Link>
        <Link to="/reservations" style={linkStyle('/reservations')}>Rezerwacje</Link>

        {isLoggedIn ? (
  <>
    <Link to="/orders" style={linkStyle('/orders')}>Zamówienia</Link>
    {(user?.role === 'STAFF' || user?.role === 'ADMIN') && (
      <Link to="/staff" style={linkStyle('/staff')}>Pracownik</Link>
    )}
    {user?.role === 'ADMIN' && (
      <Link to="/admin" style={linkStyle('/admin')}>Admin</Link>
    )}
        <Link to="/account" style={linkStyle('/account')}>Konto</Link>
    <span style={{ fontSize: '13px', color: '#555', whiteSpace: 'nowrap' }}>
      Cześć, {user?.name?.split(' ')[0]}
    </span>
    <button onClick={handleLogout} style={{
      background: 'none', border: '1.5px solid #E24B4A', color: '#E24B4A',
      padding: '5px 12px', borderRadius: '8px', cursor: 'pointer',
      fontSize: '13px', fontWeight: '500', whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      Wyloguj
    </button>
  </>
) : (
  <Link to="/login" style={linkStyle('/login')}>Zaloguj się</Link>
)}

        <Link to="/cart" style={{ textDecoration: 'none', position: 'relative', flexShrink: 0 }}>
          <span style={{ fontSize: '22px', cursor: 'pointer' }}>🛒</span>
          {totalItems > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              background: '#E24B4A',
              color: 'white',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              fontSize: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
            }}>
              {totalItems}
            </span>
          )}
        </Link>
      </div>
    </nav>
  )
}

export default Navbar