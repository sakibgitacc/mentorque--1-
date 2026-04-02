import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { callsApi } from '../../services/index'

const STATUS_COLORS = {
  scheduled: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
}

const CALL_TYPE_LABELS = {
  resume_revamp: '📄 Resume Revamp',
  job_market_guidance: '🌐 Job Market',
  mock_interview: '🎯 Mock Interview',
}

export default function AllCalls() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['all-calls', filter],
    queryFn: () => callsApi.getAllCalls(filter !== 'all' ? { status: filter } : {}),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => callsApi.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries(['all-calls']); toast.success('Status updated') },
    onError: () => toast.error('Failed to update'),
  })

  const calls = data?.data || []

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">All Calls</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Manage all booked sessions ({calls.length})</p>
        </div>
        <div className="flex gap-2">
          {['all', 'scheduled', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all capitalize ${
                filter === s ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-gray-600 text-gray-400 hover:border-indigo-500'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: 'var(--bg-card)' }} />)}</div>
      ) : calls.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-4xl mb-2">📭</p>
          <p style={{ color: 'var(--text-secondary)' }}>No calls found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {calls.map((call, i) => (
            <motion.div key={call.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{CALL_TYPE_LABELS[call.call_type]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[call.status]}`}>
                      {call.status}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    👤 {call.user?.name} ↔ 🎓 {call.mentor?.name}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    📅 {new Date(call.scheduled_at).toLocaleString()} • {call.duration_mins} min
                  </p>
                  {call.notes && <p className="text-xs mt-1 italic text-gray-500">"{call.notes}"</p>}
                </div>

                {call.status === 'scheduled' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateMutation.mutate({ id: call.id, status: 'completed' })}
                      className="text-xs px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-300 border border-emerald-600/30 hover:bg-emerald-600/40 transition-colors">
                      Complete
                    </button>
                    <button
                      onClick={() => updateMutation.mutate({ id: call.id, status: 'cancelled' })}
                      className="text-xs px-3 py-1.5 rounded-xl bg-red-600/20 text-red-300 border border-red-600/30 hover:bg-red-600/40 transition-colors">
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
