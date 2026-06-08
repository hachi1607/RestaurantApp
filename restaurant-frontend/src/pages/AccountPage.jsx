import { useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const ROLE_LABELS = {
  CLIENT: 'Klient',
  STAFF: 'Pracownik',
  ADMIN: 'Administrator',
}

function AccountPage() {
  const [data, setData] = useState(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    authAPI.me()
      .then(res => {
        setData(res.data)
        setName(res.data.name)
      })
      .catch(() => setError('Nie udało się pobrać danych konta.'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      const res = await authAPI.updateMe({ name })
      setData(res.data)
      setName(res.data.name)
      setSuccess(true)
    } catch (err) {
      const d = err.response?.data
      setError(d ? Object.values(d).flat().join(' ') : 'Nie udało się zapisać zmian.')
    } finally {
      setSaving(false)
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

  const labelStyle = {
    display: 'block', marginBottom: '6px',
    fontSize: '14px', fontWeight: '500', color: '#333',
  }

  if (loading) {
    return (
      <p style={{ textAlign: 'center', color: '#888', padding: '80px' }}>Ładowanie...</p>
    )
  }

  const unchanged = name.trim() === (data?.name || '')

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
        Moje konto
      </h1>
      <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px', fontSize: '14px' }}>
        Podgląd i edycja danych konta
      </p>

      {success && (
        <div style={{
          background: '#E8F4F0', color: '#1A6B4A', padding: '12px 16px',
          borderRadius: '8px', marginBottom: '20px', fontSize: '14px', border: '1px solid #B7E0CF',
        }}>
          ✅ Zmiany zapisane.
        </div>
      )}

      {error && (
        <div style={{
          background: '#FEECEC', color: '#C0392B', padding: '12px 16px',
          borderRadius: '8px', marginBottom: '20px', fontSize: '14px', border: '1px solid #F5C1C1',
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Imię i nazwisko</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            required
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#2E4A7A'}
            onBlur={e => e.target.style.borderColor = '#ddd'}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Email</label>
          <input
            value={data?.email || ''}
            disabled
            style={{ ...inputStyle, background: '#F4F4F4', color: '#888', cursor: 'not-allowed' }}
          />
          <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#aaa' }}>
            Adresu email nie można zmienić.
          </p>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Rola</label>
          <input
            value={ROLE_LABELS[data?.role] || data?.role || ''}
            disabled
            style={{ ...inputStyle, background: '#F4F4F4', color: '#888', cursor: 'not-allowed' }}
          />
        </div>

        <button
          type="submit"
          disabled={saving || unchanged || !name.trim()}
          style={{
            width: '100%',
            padding: '12px',
            background: (saving || unchanged || !name.trim()) ? '#aaa' : '#2E4A7A',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: (saving || unchanged || !name.trim()) ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? 'Zapisywanie...' : 'Zapisz zmiany'}
        </button>
      </form>
    </div>
  )
}

export default AccountPage