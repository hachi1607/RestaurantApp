import { useNavigate } from 'react-router-dom'
import { mockMenu } from '../services/mockData'

const FEATURES = [
  { icon: '🍕', title: 'Świeże składniki', desc: 'Każde danie przygotowywane na zamówienie z lokalnych produktów.' },
  { icon: '🚀', title: 'Szybka dostawa', desc: 'Średni czas dostawy 30 minut. Śledź swoje zamówienie na mapie.' },
  { icon: '📅', title: 'Rezerwacje online', desc: 'Zarezerwuj stolik w kilka sekund – bez telefonowania.' },
]

const OPINIONS = [
  { name: 'Marta K.', stars: 5, text: 'Najlepsza pizza w mieście! Zawsze świeża i dostarczona na czas.' },
  { name: 'Piotr W.', stars: 5, text: 'Zamawiamy tutaj regularnie. Jakość niezmiennie wysoka, polecam!' },
  { name: 'Anna N.', stars: 4, text: 'Świetne jedzenie i łatwe zamawianie przez stronę. Wrócimy!' },
]

function Stars({ count }) {
  return (
    <span style={{ color: '#F0A500', fontSize: '16px' }}>
      {'★'.repeat(count)}{'☆'.repeat(5 - count)}
    </span>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const featured = mockMenu.filter(i => i.is_available).slice(0, 3)

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>

      {/* ── HERO ── */}
      <div style={{
        background: 'linear-gradient(135deg, #2E4A7A 0%, #1a2f52 100%)',
        color: 'white',
        padding: '80px 24px',
        textAlign: 'center',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <p style={{ margin: '0 0 12px', fontSize: '15px', color: '#a8bdd4', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Restauracja w centrum miasta
        </p>
        <h1 style={{ margin: '0 0 16px', fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: '800', lineHeight: 1.2 }}>
          Smak, który zostaje<br />w pamięci
        </h1>
        <p style={{ margin: '0 0 36px', fontSize: '18px', color: '#c5d5e8', maxWidth: '520px', marginLeft: 'auto', marginRight: 'auto' }}>
          Zamów online lub zarezerwuj stolik – świeże składniki, szybka dostawa, niezapomniane smaki.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/menu')}
            style={{
              padding: '14px 36px', background: '#F0A500', color: 'white',
              border: 'none', borderRadius: '10px', fontSize: '16px',
              fontWeight: '700', cursor: 'pointer',
            }}
          >
            Zobacz menu
          </button>
          <button
            onClick={() => navigate('/reservations')}
            style={{
              padding: '14px 36px', background: 'transparent', color: 'white',
              border: '2px solid white', borderRadius: '10px', fontSize: '16px',
              fontWeight: '600', cursor: 'pointer',
            }}
          >
            Zarezerwuj stolik
          </button>
        </div>
      </div>

      {/* ── CECHY ── */}
      <div style={{
        padding: '64px 24px',
        background: '#FAFAFA',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <h2 style={{ textAlign: 'center', color: '#2E4A7A', marginBottom: '40px', fontSize: '28px' }}>
          Dlaczego my?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '24px',
          maxWidth: '900px',
          margin: '0 auto',
        }}>
          {FEATURES.map(f => (
            <div key={f.title} style={{
              background: 'white',
              borderRadius: '14px',
              padding: '28px 24px',
              textAlign: 'center',
              border: '1px solid #e0e0e0',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
            }}>
              <p style={{ fontSize: '40px', margin: '0 0 12px' }}>{f.icon}</p>
              <h3 style={{ margin: '0 0 10px', color: '#1a1a2e', fontSize: '17px' }}>{f.title}</h3>
              <p style={{ margin: 0, color: '#888', fontSize: '14px', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── POLECANE DANIA ── */}
      <div style={{
        padding: '64px 24px',
        background: 'white',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <h2 style={{ textAlign: 'center', color: '#2E4A7A', marginBottom: '8px', fontSize: '28px' }}>
          Polecane dania
        </h2>
        <p style={{ textAlign: 'center', color: '#888', marginBottom: '40px', fontSize: '15px' }}>
          Sprawdź co polecają nasi stali klienci
        </p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px',
          maxWidth: '900px',
          margin: '0 auto',
        }}>
          {featured.map(item => (
            <div key={item.id} style={{
              border: '1px solid #e0e0e0',
              borderRadius: '14px',
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}>
              <div style={{
                background: 'linear-gradient(135deg, #EEF2F8, #dce6f5)',
                height: '120px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
              }}>
                🍽️
              </div>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', color: '#1a1a2e' }}>{item.name}</h3>
                  <span style={{ fontWeight: '700', color: '#2E4A7A' }}>{item.price} zł</span>
                </div>
                <p style={{ margin: '0 0 14px', color: '#888', fontSize: '13px' }}>{item.description}</p>
                <button
                  onClick={() => navigate('/menu')}
                  style={{
                    width: '100%', padding: '9px', background: '#2E4A7A',
                    color: 'white', border: 'none', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                  }}
                >
                  Zamów teraz
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <button
            onClick={() => navigate('/menu')}
            style={{
              padding: '12px 32px', background: 'white', color: '#2E4A7A',
              border: '2px solid #2E4A7A', borderRadius: '10px',
              fontSize: '15px', fontWeight: '600', cursor: 'pointer',
            }}
          >
            Zobacz pełne menu →
          </button>
        </div>
      </div>

      {/* ── OPINIE ── */}
      <div style={{
        padding: '64px 24px',
        background: '#F7F9FF',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <h2 style={{ textAlign: 'center', color: '#2E4A7A', marginBottom: '40px', fontSize: '28px' }}>
          Co mówią nasi klienci?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          maxWidth: '900px',
          margin: '0 auto',
        }}>
          {OPINIONS.map(o => (
            <div key={o.name} style={{
              background: 'white', borderRadius: '14px', padding: '24px',
              border: '1px solid #e0e0e0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}>
              <Stars count={o.stars} />
              <p style={{ margin: '12px 0', color: '#444', fontSize: '14px', lineHeight: 1.7, fontStyle: 'italic' }}>
                „{o.text}"
              </p>
              <p style={{ margin: 0, fontWeight: '600', color: '#2E4A7A', fontSize: '14px' }}>{o.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{
        background: '#1A6B4A',
        color: 'white',
        padding: '60px 24px',
        textAlign: 'center',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '28px' }}>Głodny? Zamów teraz!</h2>
        <p style={{ margin: '0 0 28px', color: '#a8d5c2', fontSize: '16px' }}>
          Dostawa w 30 minut lub odbiór osobisty.
        </p>
        <button
          onClick={() => navigate('/menu')}
          style={{
            padding: '14px 40px', background: 'white', color: '#1A6B4A',
            border: 'none', borderRadius: '10px', fontSize: '16px',
            fontWeight: '700', cursor: 'pointer',
          }}
        >
          Zamów online →
        </button>
      </div>

      {/* ── FOOTER ── */}
      <footer style={{
        background: '#1a2f52',
        color: '#a8bdd4',
        padding: '32px 24px',
        textAlign: 'center',
        fontSize: '14px',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <p style={{ margin: '0 0 8px', fontWeight: '600', color: 'white', fontSize: '16px' }}>
          🍕 RestaurantApp
        </p>
        <p style={{ margin: 0 }}>ul. Jurowiecka 19, 15-101 Białystok · tel. 123 456 789</p>
        <p style={{ margin: '8px 0 0', fontSize: '12px' }}>© 2026 RestaurantApp. Wszelkie prawa zastrzeżone.</p>
      </footer>
    </div>
  )
}

export default HomePage