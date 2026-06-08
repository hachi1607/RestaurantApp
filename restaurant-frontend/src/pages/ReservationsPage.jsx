import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { reservationsAPI } from '../services/api'

// Statusy rezerwacji zgodne z backendem (ReservationStatus):
// PENDING / CONFIRMED / CANCELLED. Fallback chroni przed nieznanym statusem.
const RES_STATUS = {
  PENDING:   { label: 'Oczekuje na potwierdzenie', color: '#D35400', bg: '#FFF4E0' },
  CONFIRMED: { label: 'Potwierdzona',              color: '#1A6B4A', bg: '#E8F4F0' },
  CANCELLED: { label: 'Anulowana',                 color: '#888',    bg: '#F0F0F0' },
}

function ReservationStatusBadge({ status }) {
  const s = RES_STATUS[status] || { label: status, color: '#888', bg: '#F0F0F0' }
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: '4px 12px', borderRadius: '20px',
      fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

function ReservationsPage() {
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ date: '', time: '', seats: 2 })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Lista własnych rezerwacji klienta
  const [reservations, setReservations] = useState([])
  const [loadingList, setLoadingList] = useState(true)

  const fetchReservations = () => {
    reservationsAPI.getAll()
      .then(res => {
        const data = res.data.results || res.data
        setReservations(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => setLoadingList(false))
  }

  useEffect(() => {
    if (!isLoggedIn) {
      setLoadingList(false)
      return
    }
    setLoadingList(true)
    fetchReservations()
  }, [isLoggedIn])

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
    setSuccess(false)
    try {
      await reservationsAPI.create(formData)
      setSuccess(true)
      setFormData({ date: '', time: '', seats: 2 })
      fetchReservations() // odśwież listę, żeby nowa rezerwacja od razu się pojawiła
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

  return (
    <div style={{ maxWidth: '480px', margin: '60px auto', padding: '0 24px' }}>

      {/* ── FORMULARZ ── */}
      <div style={{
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

        {success && (
          <div style={{
            background: '#E8F4F0',
            color: '#1A6B4A',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            border: '1px solid #B7E0CF',
          }}>
            ✅ Rezerwacja złożona! Status znajdziesz na liście poniżej.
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

      {/* ── MOJE REZERWACJE ── */}
      {isLoggedIn && (
        <div style={{ marginTop: '36px' }}>
          <h2 style={{ color: '#2E4A7A', marginBottom: '16px', fontSize: '20px' }}>
            Twoje rezerwacje
          </h2>

          {loadingList ? (
            <p style={{ textAlign: 'center', color: '#888', padding: '24px' }}>
              Ładowanie...
            </p>
          ) : reservations.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', padding: '24px' }}>
              Nie masz jeszcze żadnych rezerwacji.
            </p>
          ) : (
            reservations.map(r => (
              <div key={r.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 20px',
                marginBottom: '10px',
                border: '1px solid #e0e0e0',
                borderRadius: '12px',
                background: 'white',
                flexWrap: 'wrap',
                gap: '12px',
              }}>
                <div>
                  <p style={{ margin: 0, fontWeight: '600', color: '#1a1a2e' }}>
                    📅 {r.date} o {r.time}
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#888' }}>
                    {r.seats} {r.seats === 1 ? 'osoba' : r.seats < 5 ? 'osoby' : 'osób'}
                  </p>
                </div>
                <ReservationStatusBadge status={r.status} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default ReservationsPage
