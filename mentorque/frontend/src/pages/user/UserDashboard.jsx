import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { callsApi } from '../../services/index'
import useAuthStore from '../../store/authStore'
import StatCard from '../../components/shared/StatCard'
import TagBadge from '../../components/shared/TagBadge'

const CALL_TYPE_LABELS = {
  resume_revamp: '📄 Resume Revamp',
  job_market_guidance: '🌐 Job Market Guidance',
  mock_interview: '🎯 Mock Interview',
}

const STATUS_COLORS = {
  scheduled: 'bg-blue-500/20 text-blue-300',
  completed: 'bg-emerald-500/20 text-emerald-300',
  cancelled: 'bg-red-500/20 text-red-300',
}

export default function UserDashboard() {
  const { user } = useAuthStore()
  const { data, isLoading } = useQuery({
    queryKey: ['my-calls'],
    queryFn: callsApi.getMyCalls,
  })

  const calls = data?.data || []
  const upcoming = calls.filter(c => c.status === 'scheduled')
  const completed = calls.filter(c => c.status === 'completed')

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Here's your mentoring overview
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Upcoming Sessions" value={upcoming.length} icon="📅" color="indigo" delay={0.1} />
        <StatCard label="Completed Sessions" value={completed.length} icon="✅" color="emerald" delay={0.2} />
        <StatCard label="Total Sessions" value={calls.length} icon="🎯" color="amber" delay={0.3} />
      </div>

      {/* Profile tags */}
      {user?.tags?.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-5 mb-6"
        >
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>YOUR PROFILE TAGS</h2>
          <div className="flex flex-wrap gap-2">
            {user.tags.map(t => <TagBadge key={t} tag={t} />)}
          </div>
          {user.description && (
            <p className="text-sm mt-3" style={{ color: 'var(--text-secondary)' }}>{user.description}</p>
          )}
        </motion.div>
      )}

      {/* Upcoming calls */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <h2 className="text-lg font-semibold mb-4">Upcoming Sessions</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1,2].map(i => <div key={i} className="h-20 rounded-2xl animate-pulse" style={{ background: 'var(--bg-card)' }} />)}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-4xl mb-2">📭</p>
            <p style={{ color: 'var(--text-secondary)' }}>No upcoming sessions yet. Admin will schedule one soon!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((call, i) => (
              <motion.div
                key={call.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{CALL_TYPE_LABELS[call.call_type]}</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Mentor: {call.mentor?.name} • {new Date(call.scheduled_at).toLocaleString()}
                  </p>
                  {call.notes && <p className="text-xs mt-1 text-gray-500">{call.notes}</p>}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_COLORS[call.status]}`}>
                  {call.status}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
