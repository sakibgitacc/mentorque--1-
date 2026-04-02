import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import useAuthStore from '../../store/authStore'

const navItems = [
  { label: 'Home', to: '/' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    const persisted = window.localStorage.getItem('mentorque-auth')
    let persistedToken = null

    if (persisted) {
      try {
        const parsed = JSON.parse(persisted)
        persistedToken = parsed?.state?.token
      } catch (error) {
        persistedToken = null
      }
    }

    setLoggedIn(Boolean(isAuthenticated || persistedToken))
  }, [isAuthenticated])

  const dashboardLink = user?.role ? `/${user.role}/dashboard` : '/login/user'

  const handleLogout = () => {
    logout()
    window.localStorage.removeItem('token')
    setMenuOpen(false)
    navigate('/login/user')
  }

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/95 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <NavLink to="/" className="flex items-center gap-3 text-white">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-lg font-semibold shadow-lg shadow-sky-500/20">
            M
          </div>
          <div>
            <p className="text-lg font-semibold">MentorQue</p>
            <p className="text-xs text-slate-400">Smart mentoring</p>
          </div>
        </NavLink>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {loggedIn && (
            <NavLink
              to={dashboardLink}
              className="rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
            >
              Dashboard
            </NavLink>
          )}

          {!loggedIn ? (
            <NavLink
              to="/login/user"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-medium text-slate-100 transition hover:border-sky-300/40 hover:bg-white/10"
            >
              Login
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-medium text-slate-100 transition hover:border-rose-300/40 hover:bg-rose-500/10"
            >
              Logout
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 md:hidden"
          aria-label="Toggle menu"
        >
          <span className="text-2xl">{menuOpen ? '✕' : '☰'}</span>
        </button>
      </div>

      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.25 }}
          className="border-t border-white/10 bg-slate-950/95 px-6 py-5 md:hidden"
        >
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`
                }
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}

            {loggedIn && (
              <NavLink
                to={dashboardLink}
                className="rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </NavLink>
            )}

            {!loggedIn ? (
              <NavLink
                to="/login/user"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-medium text-slate-100 transition hover:border-sky-300/40 hover:bg-white/10"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </NavLink>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-medium text-slate-100 transition hover:border-rose-300/40 hover:bg-rose-500/10"
              >
                Logout
              </button>
            )}
          </div>
        </motion.div>
      )}
    </motion.header>
  )
}
