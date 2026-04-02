import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/shared/Navbar'
import useAuthStore from '../store/authStore'

const features = [
  {
    title: 'AI-powered recommendations',
    description: 'Find the perfect mentor using intelligent matching across skills, availability and goals.',
    icon: '🤖',
  },
  {
    title: 'Smart availability matching',
    description: 'See exact common time slots and book calls without the back-and-forth.',
    icon: '📅',
  },
  {
    title: 'Role-based access control',
    description: 'Separate dashboards for users, mentors and admins with custom workflows.',
    icon: '🔐',
  },
]

export default function HomePage() {
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()

  const dashboardLink = user?.role ? `/${user.role}/dashboard` : '/login/user'
  const handleGetStarted = () => navigate(isAuthenticated ? dashboardLink : '/login/user')
  const handleLogin = () => navigate('/login/user?redirect=/')

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_30%)]" />
        <div className="pointer-events-none absolute right-0 top-32 h-72 w-72 rounded-full bg-gradient-to-r from-indigo-500/30 to-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute left-0 top-64 h-56 w-56 rounded-full bg-gradient-to-r from-fuchsia-500/20 to-violet-500/10 blur-3xl" />

        <section className="mx-auto flex max-w-7xl flex-col gap-14 px-6 py-16 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <span className="inline-flex rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">
                AI-based mentoring
              </span>
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                Smart Mentoring, Perfectly Scheduled
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                MentorQue helps learners, mentors, and admins connect using AI-powered recommendations, availability matching, and role-specific dashboards.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="group inline-flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-400 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-sky-500/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-sky-500/40"
                >
                  Get Started
                </button>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-8 py-3 text-base font-medium text-slate-100 transition duration-300 hover:border-sky-300/40 hover:bg-white/10"
                >
                  Login
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl"
            >
              <div className="absolute left-1/2 top-8 h-24 w-24 -translate-x-1/2 rounded-full bg-sky-400/10 blur-3xl" />
              <div className="space-y-6">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/90 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Live mentor match</p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-400">Best match for your goal</p>
                      <h3 className="mt-2 text-2xl font-semibold text-white">Priya Sharma</h3>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-300">
                      92%
                    </span>
                  </div>
                </div>
                <div className="grid gap-4 rounded-[28px] border border-white/10 bg-slate-950/90 p-5 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Next available</p>
                    <p className="mt-2 text-lg font-semibold text-white">Today, 5:00 PM</p>
                  </div>
                  <div className="rounded-3xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Session type</p>
                    <p className="mt-2 text-lg font-semibold text-white">Mock Interview</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.section
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="grid gap-6 sm:grid-cols-3"
          >
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-[28px] border border-white/10 bg-slate-900/80 p-6 transition hover:-translate-y-1 hover:border-sky-500/20 hover:bg-slate-900/95"
              >
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-sky-400 text-2xl shadow-lg shadow-sky-500/10">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{feature.description}</p>
              </div>
            ))}
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="grid gap-6 rounded-[32px] border border-white/10 bg-slate-900/85 px-8 py-10 shadow-2xl shadow-slate-950/30"
          >
            <div className="grid gap-4 md:grid-cols-2 md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-sky-300">Why MentorQue</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">
                  One platform for every role and every goal.
                </h2>
              </div>
              <div className="rounded-full bg-slate-800/80 px-4 py-2 text-sm text-slate-400">
                Fast, polished, and built for modern teams.
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-[24px] border border-white/10 bg-slate-950/80 p-6">
                <h3 className="text-lg font-semibold text-white">Mentor discovery</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">Browse mentors with verified availability, tags, and smart recommendations.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-slate-950/80 p-6">
                <h3 className="text-lg font-semibold text-white">Smooth scheduling</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">Match time slots and book calls instantly, without manual coordination.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-slate-950/80 p-6">
                <h3 className="text-lg font-semibold text-white">Secure access</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">Role-specific dashboards for users, mentors, and admins keep actions clear and safe.</p>
              </div>
            </div>
          </motion.section>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-slate-950/95 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>MentorQue — AI mentorship scheduling made simple.</p>
          <p>Designed for students, mentors, and admins.</p>
        </div>
      </footer>
    </div>
  )
}
