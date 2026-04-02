import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { usersApi, callsApi } from '../../services/index'
import StatCard from '../../components/shared/StatCard'

export default function AdminDashboard() {
  const { data: usersData } = useQuery({ queryKey: ['all-users'], queryFn: usersApi.getAllUsers })
  const { data: mentorsData } = useQuery({ queryKey: ['all-mentors'], queryFn: usersApi.getAllMentors })
  const { data: callsData } = useQuery({ queryKey: ['all-calls'], queryFn: () => callsApi.getAllCalls({}) })

  const users = usersData?.data || []
  const mentors = mentorsData?.data || []
  const calls = callsData?.data || []
  const scheduled = calls.filter(c => c.status === 'scheduled')
  const completed = calls.filter(c => c.status === 'completed')

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">Admin Dashboard 🛠</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          System overview — manage users, mentors, and bookings
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={users.length} icon="👥" color="indigo" delay={0.1} />
        <StatCard label="Total Mentors" value={mentors.length} icon="🎓" color="emerald" delay={0.15} />
        <StatCard label="Scheduled Calls" value={scheduled.length} icon="📅" color="amber" delay={0.2} />
        <StatCard label="Completed Calls" value={completed.length} icon="✅" color="rose" delay={0.25} />
      </div>

      {/* Recent calls */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <h2 className="text-lg font-semibold mb-4">Recent Bookings</h2>
        {calls.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-4xl mb-2">📭</p>
            <p style={{ color: 'var(--text-secondary)' }}>No calls booked yet. Use AI Recommendations to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {calls.slice(0, 5).map((call, i) => (
              <motion.div key={call.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{call.call_type?.replace(/_/g, ' ').toUpperCase()}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {call.user?.name} ↔ {call.mentor?.name} • {new Date(call.scheduled_at).toLocaleString()}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  call.status === 'scheduled' ? 'bg-blue-500/20 text-blue-300' :
                  call.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300' :
                  'bg-red-500/20 text-red-300'
                }`}>{call.status}</span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
