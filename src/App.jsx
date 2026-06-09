import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import VoiceIndicator from './components/VoiceIndicator'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import ScanPage from './pages/ScanPage'
import ShoppingListPage from './pages/ShoppingListPage'

export default function App() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-surface-950 text-surface-100 font-sans">
      <Navbar />
      <VoiceIndicator />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/list" element={<ShoppingListPage />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}
