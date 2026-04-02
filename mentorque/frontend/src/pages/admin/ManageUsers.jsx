import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { usersApi } from '../../services/index'
import TagBadge from '../../components/shared/TagBadge'

export default function ManageUsers() {
  const { data, isLoading } = useQuery({ queryKey: ['all-users'], queryFn: usersApi.getAllUsers })
  const users = data?.data || []

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">Manage Users</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          View user requirements and profiles ({users.length} total)
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: 'var(--bg-card)' }} />)}</div>
      ) : (
        <div className="grid gap-4">
          {users.map((user, i) => (
            <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-lg font-bold text-white flex-shrink-0">
                  {user.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{user.name}</h3>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{user.email}</span>
                  </div>
                  {user.description && (
                    <p className="text-sm mt-1 mb-2" style={{ color: 'var(--text-secondary)' }}>{user.description}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {(user.tags || []).map(t => <TagBadge key={t} tag={t} />)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
