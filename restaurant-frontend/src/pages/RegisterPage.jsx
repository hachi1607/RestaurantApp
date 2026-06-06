import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../services/api'

function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', password2: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (formData.password !== formData.password2) {
      setError('Hasła nie są identyczne')
      return
    }
    if (formData.password.length < 8) {
      setError('Hasło musi mieć co najmniej 8 znaków')
      return
    }
    setLoading(true)
    try {
      await authAPI.register({
        email: formData.email,
        password: formData.password,
        name: formData.name,
      })
      navigate('/login')
    } catch (err) {
      const data = err.response?.data
      if (data?.email) setError(`Email: ${data.email[0]}`)
      else if (data?.password) setError(`Hasło: ${data.password[0]}`)
      else setError('Błąd rejestracji. Spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px', border: '1.5px solid #ddd',
    borderRadius: '8px', fontSize: '15px', outline: 'none', boxSizing: 'border-box',
  }

  return (
    <div style={{
      maxWidth: '420px', margin: '60px auto', padding: '40px',
      border: '1px solid #e0e0e0', borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)', background: 'white',
    }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '8px', textAlign: 'center' }}>Zarejestruj się</h1>
      <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px', fontSize: '14px' }}>Stwórz konto i zamawiaj online</p>

      {error && (
        <div style={{
          background: '#FEECEC', color: '#C0392B', padding: '12px 16px',
          borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
          border: '1px solid #F5C1C1',
        }}>{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        {[
          { label: 'Imię i nazwisko', name: 'name', type: 'text', placeholder: 'Jan Kowalski' },
          { label: 'Email', name: 'email', type: 'email', placeholder: 'twoj@email.com' },
          { label: 'Hasło', name: 'password', type: 'password', placeholder: '••••••••' },
          { label: 'Powtórz hasło', name: 'password2', type: 'password', placeholder: '••••••••' },
        ].map(field => (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
              {field.label}
            </label>
            <input
              type={field.type} name={field.name}
              value={formData[field.name]} onChange={handleChange}
              placeholder={field.placeholder} required style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#2E4A7A'}
              onBlur={e => e.target.style.borderColor = '#ddd'}
            />
          </div>
        ))}
        <button type="submit" disabled={loading} style={{
          width: '100%', padding: '12px', marginTop: '8px',
          background: loading ? '#aaa' : '#2E4A7A',
          color: 'white', border: 'none', borderRadius: '8px',
          fontSize: '15px', fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}>
          {loading ? 'Rejestracja...' : 'Zarejestruj się'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#888' }}>
        Masz już konto?{' '}
        <Link to="/login" style={{ color: '#2E4A7A', fontWeight: '600', textDecoration: 'none' }}>
          Zaloguj się
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage