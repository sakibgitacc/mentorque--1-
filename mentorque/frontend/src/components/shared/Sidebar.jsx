import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogOut } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { authApi } from '../../services/index'
import toast from 'react-hot-toast'

export default function Sidebar({ navItems, roleLabel, roleColor, roleGradient }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
    logout()
    navigate('/')
    toast.success('Logged out')
  }

  return (
    <motion.aside initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      className="w-64 flex-shrink-0 flex flex-col h-screen sticky top-0"
      style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}>

      {/* Logo */}
      <div className="p-6" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-xl font-bold gradient-text">MentorQue</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>Scheduling Platform</p>
      </div>

      {/* User card */}
      <div className="p-4 m-4 rounded-xl" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br ${roleGradient || 'from-indigo-500 to-purple-500'}`}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor}`}>{roleLabel}</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        <p className="text-xs font-semibold px-3 mb-2" style={{ color: 'var(--text-secondary)' }}>NAVIGATION</p>
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }>
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full transition-all text-gray-400 hover:bg-red-500/10 hover:text-red-400">
          <LogOut size={15} /> Logout
        </button>
      </div>
    </motion.aside>
  )
}
