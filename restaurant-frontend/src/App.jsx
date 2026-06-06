import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartProvider'
import { AuthProvider } from './context/AuthProvider'
import Navbar from './components/layout/Navbar'
import HomePage from './pages/HomePage'
import MenuPage from './pages/MenuPage'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ReservationsPage from './pages/ReservationsPage'
import OrderPage from './pages/OrderPage'
import StaffPanel from './pages/StaffPanel'
import AdminPanel from './pages/AdminPanel'
import OrderTrackingPage from './pages/OrderTrackingPage'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Navbar />
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/staff" element={<StaffPanel />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/orders" element={<OrderTrackingPage />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}

export default App