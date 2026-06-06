import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { authAPI } from '../services/api'

function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authAPI.login(formData)
      login(res.data.access, res.data.refresh)
      navigate('/')
    } catch (err) {
      setError('Nieprawidłowy email lub hasło')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      maxWidth: '420px', margin: '60px auto', padding: '40px',
      border: '1px solid #e0e0e0', borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)', background: 'white',
    }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '8px', textAlign: 'center' }}>Zaloguj się</h1>
      <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px', fontSize: '14px' }}>Witaj ponownie!</p>

      {error && (
        <div style={{
          background: '#FEECEC', color: '#C0392B', padding: '12px 16px',
          borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
          border: '1px solid #F5C1C1',
        }}>{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>Email</label>
          <input
            type="email" name="email" value={formData.email}
            onChange={handleChange} placeholder="twoj@email.com" required
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = '#2E4A7A'}
            onBlur={e => e.target.style.borderColor = '#ddd'}
          />
        </div>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>Hasło</label>
          <input
            type="password" name="password" value={formData.password}
            onChange={handleChange} placeholder="••••••••" required
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = '#2E4A7A'}
            onBlur={e => e.target.style.borderColor = '#ddd'}
          />
        </div>
        <button type="submit" disabled={loading} style={{
          width: '100%', padding: '12px',
          background: loading ? '#aaa' : '#2E4A7A',
          color: 'white', border: 'none', borderRadius: '8px',
          fontSize: '15px', fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}>
          {loading ? 'Logowanie...' : 'Zaloguj się'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#888' }}>
        Nie masz konta?{' '}
        <Link to="/register" style={{ color: '#2E4A7A', fontWeight: '600', textDecoration: 'none' }}>
          Zarejestruj się
        </Link>
      </p>
    </div>
  )
}

export default LoginPage