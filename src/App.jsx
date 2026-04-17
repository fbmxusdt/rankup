import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'
import Swap from './pages/Swap'

export default function App() {
  return (
    <div className="min-h-screen bg-navy-950 text-ocean-50 font-body">
      <Navbar />
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/swap"      element={<Swap />} />
        <Route path="/admin"     element={<Admin />} />
      </Routes>
    </div>
  )
}
