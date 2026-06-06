import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { reservationsAPI } from '../services/api'

function ReservationsPage() {
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ date: '', time: '', seats: 2 })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    setLoading(true)
    setError('')
    try {
      await reservationsAPI.create(formData)
      setSuccess(true)
    } catch (err) {
      setError('Błąd rezerwacji. Spróbuj ponownie.')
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

  if (success) {
    return (
      <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '24px' }}>
        <p style={{ fontSize: '52px' }}>✅</p>
        <h2 style={{ color: '#1A6B4A' }}>Rezerwacja złożona!</h2>
        <p style={{ color: '#555' }}>
          Stolik na <strong>{formData.seats} osoby</strong> zarezerwowany na{' '}
          <strong>{formData.date}</strong> o <strong>{formData.time}</strong>.
        </p>
        <button
          onClick={() => { setSuccess(false); setFormData({ date: '', time: '', seats: 2 }) }}
          style={{
            marginTop: '20px',
            padding: '10px 28px',
            background: '#2E4A7A',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '15px',
          }}
        >
          Nowa rezerwacja
        </button>
      </div>
    )
  }

  return (
    <div style={{
      maxWidth: '480px',
      margin: '60px auto',
      padding: '40px',
      border: '1px solid #e0e0e0',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      background: 'white',
    }}>
      <h1 style={{ color: '#2E4A7A', marginBottom: '8px', textAlign: 'center' }}>
        Zarezerwuj stolik
      </h1>
      <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px', fontSize: '14px' }}>
        Wybierz datę, godzinę i liczbę osób
      </p>

      {!isLoggedIn && (
        <div style={{
          background: '#FFF4E0',
          color: '#7A3A00',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '14px',
          border: '1px solid #F5D8A0',
        }}>
          Musisz być zalogowany żeby zarezerwować stolik.
        </div>
      )}

      {error && (
        <div style={{
          background: '#FEECEC',
          color: '#C0392B',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '14px',
          border: '1px solid #F5C1C1',
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
            Data
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            min={new Date().toISOString().split('T')[0]}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#2E4A7A'}
            onBlur={e => e.target.style.borderColor = '#ddd'}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
            Godzina
          </label>
          <select
            name="time"
            value={formData.time}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Wybierz godzinę</option>
            {['12:00','12:30','13:00','13:30','14:00','14:30','15:00',
              '15:30','16:00','16:30','17:00','17:30','18:00','18:30',
              '19:00','19:30','20:00','20:30','21:00'].map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
            Liczba osób
          </label>
          <select
            name="seats"
            value={formData.seats}
            onChange={handleChange}
            style={inputStyle}
          >
            {[1,2,3,4,5,6,7,8].map(n => (
              <option key={n} value={n}>{n} {n === 1 ? 'osoba' : n < 5 ? 'osoby' : 'osób'}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            background: loading ? '#aaa' : '#2E4A7A',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Rezerwowanie...' : 'Zarezerwuj stolik'}
        </button>
      </form>
    </div>
  )
}

export default ReservationsPage