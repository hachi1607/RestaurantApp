import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/**
 * Chroni trasę.
 * - bez `roles`  → wpuszcza każdego zalogowanego
 * - z `roles`    → wpuszcza tylko podane role (np. ['ADMIN'] albo ['STAFF','ADMIN'])
 *
 * AuthProvider renderuje dzieci dopiero gdy loading=false, więc tutaj
 * isLoggedIn i user są już ustalone (brak migotania przy odświeżeniu strony).
 */
function ProtectedRoute({ children, roles }) {
  const { isLoggedIn, user } = useAuth()

  // niezalogowany → na stronę logowania
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  // user jeszcze się dociąga (krótkie okno tuż po loginie) — nie przekierowuj
  if (roles && !user) {
    return null
  }

  // zalogowany, ale nie ma wymaganej roli → na stronę główną
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
