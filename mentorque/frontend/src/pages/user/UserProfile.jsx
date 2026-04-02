import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { usersApi } from '../../services/index'
import useAuthStore from '../../store/authStore'
import TagBadge from '../../components/shared/TagBadge'

const ALL_USER_TAGS = ['tech', 'non_tech', 'good_communication', 'asks_a_lot_of_questions']

export default function UserProfile() {
  const { user, updateUser } = useAuthStore()
  const [description, setDescription] = useState(user?.description || '')
  const [tags, setTags] = useState(user?.tags || [])

  const mutation = useMutation({
    mutationFn: (data) => usersApi.updateProfile(user.id, data),
    onSuccess: (res) => {
      updateUser(res.data)
      toast.success('Profile updated!')
    },
    onError: () => toast.error('Failed to update'),
  })

  const toggleTag = (tag) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  return (
    <div className="max-w-2xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">My Profile</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Update your tags and description so admin can match you with the right mentor
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-6 space-y-6">

        {/* Basic info */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-bold text-white">
            {user?.name?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.name}</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium mb-3">Your Tags</label>
          <div className="flex flex-wrap gap-2">
            {ALL_USER_TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  tags.includes(tag)
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'border-gray-600 text-gray-400 hover:border-indigo-500 hover:text-indigo-300'
                }`}>
                {tag.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">About You</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe your background, goals, and what you're looking for in a mentor..."
            className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
            style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            This helps the AI match you with the right mentor
          </p>
        </div>

        <button
          onClick={() => mutation.mutate({ tags, description })}
          disabled={mutation.isPending}
          className="px-6 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-60"
        >
          {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </motion.div>
    </div>
  )
}
