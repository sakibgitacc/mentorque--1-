import { useState } from 'react'
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

const ROLE_CONFIG = {
  user: {
    label: 'User Portal',
    gradient: 'from-violet-600 to-indigo-600',
    glow: 'rgba(99,102,241,0.15)',
    icon: '👤',
    description: 'Manage your schedule & track mentoring sessions',
    demoEmail: 'amit@example.com',
    demoPass: 'User@123',
    badge: 'bg-violet-500/20 text-violet-300',
  },
  mentor: {
    label: 'Mentor Portal',
    gradient: 'from-emerald-600 to-teal-600',
    glow: 'rgba(16,185,129,0.15)',
    icon: '🎓',
    description: 'Set your availability & guide mentees',
    demoEmail: 'arjun@mentorque.com',
    demoPass: 'Mentor@123',
    badge: 'bg-emerald-500/20 text-emerald-300',
  },
  admin: {
    label: 'Admin Portal',
    gradient: 'from-rose-600 to-pink-600',
    glow: 'rgba(244,63,94,0.15)',
    icon: '🛠',
    description: 'Full control — match mentors & book sessions',
    demoEmail: 'admin@mentorque.com',
    demoPass: 'Admin@123',
    badge: 'bg-rose-500/20 text-rose-300',
  },
}

export default function LoginPage() {
  const { role } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const activeRole = ROLE_CONFIG[role] ? role : 'user'
  const config = ROLE_CONFIG[activeRole]

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    console.log('LOGIN CLICKED')
    console.log({ email, password })
    setLoading(true)

    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, role: activeRole }),
      })

      const text = await response.text()
      let data = null
      try {
        data = text ? JSON.parse(text) : null
      } catch (parseError) {
        console.error('Failed to parse login response', parseError, text)
      }
      console.log('response data', data)

      const userData = data?.user || data?.data?.user || data?.payload?.user
      const token = data?.token || data?.data?.token || data?.payload?.token

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || data?.error || text || 'Invalid credentials')
      }

      if (!userData || !userData.role) {
        throw new Error('Login response missing user role')
      }

      if (token) {
        localStorage.setItem('token', token)
      }

      setAuth(userData, token || null)
      toast.success(`Welcome back, ${userData?.name?.split(' ')[0] || 'there'}!`)

      const redirectMap = {
        admin: '/admin/dashboard',
        mentor: '/mentor/dashboard',
        user: '/user/dashboard',
      }
      const fromQuery = new URLSearchParams(location.search).get('redirect')
      const redirectTo = fromQuery || redirectMap[userData.role] || '/'
      console.log('Redirecting to:', redirectTo)

      navigate(redirectTo, { replace: true })
    } catch (error) {
      console.error('Login error', error)
      toast.error(error.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-10`} />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(99,102,241,0.1) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.08) 0%, transparent 60%)'
        }} />

        {/* Logo */}
        <div className="relative z-10">
          <h1 className="text-2xl font-bold gradient-text">MentorQue</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Mentoring Call Scheduling</p>
        </div>

        {/* Center content */}
        <div className="relative z-10">
          <div className="text-6xl mb-6">{config.icon}</div>
          <h2 className="text-4xl font-bold mb-4 leading-tight">
            Smart Mentoring,<br />
            <span className="gradient-text">Perfectly Scheduled</span>
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            AI-powered mentor matching with smart availability overlap detection.
          </p>

          {/* Features */}
          <div className="mt-8 space-y-3">
            {['AI-powered mentor recommendations', 'Smart availability overlap detection', 'Role-based access control'].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs text-white">✓</span>
                </div>
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10">
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Built with React + Node.js + Gemini AI</p>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }} className="w-full max-w-md">

          {/* Role badge */}
          <div className="mb-8">
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${config.badge}`}>
              {config.icon} {config.label}
            </span>
            <h2 className="text-3xl font-bold mt-4 mb-2">Sign In</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{config.description}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>EMAIL ADDRESS</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>PASSWORD</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} required placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all pr-12"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-gradient-to-r ${config.gradient} text-white transition-all`}
              style={{ opacity: loading ? 0.7 : 1, marginTop: '1.5rem' }}>
              {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 p-4 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>🔑 DEMO CREDENTIALS</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono" style={{ color: 'var(--text-primary)' }}>{config.demoEmail}</p>
                <p className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{config.demoPass}</p>
              </div>
              <button type="button" onClick={() => { setEmail(config.demoEmail); setPassword(config.demoPass) }}
                className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 transition-colors font-medium">
                Auto Fill
              </button>
            </div>
          </div>

          {/* Role switcher */}
          <div className="mt-6">
            <p className="text-xs text-center mb-3" style={{ color: 'var(--text-secondary)' }}>Login as different role</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ROLE_CONFIG).map(([r, cfg]) => (
                <Link key={r} to={`/login/${r}`}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                    r === role
                      ? `bg-gradient-to-r ${cfg.gradient} border-transparent text-white`
                      : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                  }`}>
                  {cfg.icon} <span className="capitalize">{r}</span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
