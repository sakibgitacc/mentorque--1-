import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Edit2, Save, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { usersApi } from '../../services/index'
import TagBadge from '../../components/shared/TagBadge'

const ALL_MENTOR_TAGS = ['big_tech', 'senior_developer', 'good_communication', 'tech', 'non_tech', 'ireland', 'public_company', 'career_coach']

export default function ManageMentors() {
  const qc = useQueryClient()
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  const { data, isLoading } = useQuery({ queryKey: ['all-mentors'], queryFn: usersApi.getAllMentors })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => usersApi.updateMentorMetadata(id, data),
    onSuccess: () => { qc.invalidateQueries(['all-mentors']); toast.success('Mentor updated!'); setEditingId(null) },
    onError: () => toast.error('Failed to update'),
  })

  const mentors = data?.data || []

  const startEdit = (mentor) => {
    setEditingId(mentor.id)
    setEditForm({
      tags: [...(mentor.mentor_metadata?.tags || [])],
      description: mentor.mentor_metadata?.description || '',
      company: mentor.mentor_metadata?.company || '',
      domain: mentor.mentor_metadata?.domain || '',
    })
  }

  const toggleTag = (tag) => {
    setEditForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag]
    }))
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">Manage Mentors</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Edit mentor tags & descriptions for better AI matching ({mentors.length} total)
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-32 rounded-2xl animate-pulse" style={{ background: 'var(--bg-card)' }} />)}</div>
      ) : (
        <div className="grid gap-4">
          {mentors.map((mentor, i) => (
            <motion.div key={mentor.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-5">

              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-lg font-bold text-white">
                    {mentor.name[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold">{mentor.name}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{mentor.email}</p>
                  </div>
                </div>
                <button onClick={() => editingId === mentor.id ? setEditingId(null) : startEdit(mentor)}
                  className="p-2 rounded-xl hover:bg-white/5 transition-colors" style={{ color: 'var(--text-secondary)' }}>
                  {editingId === mentor.id ? <X size={16} /> : <Edit2 size={16} />}
                </button>
              </div>

              <AnimatePresence>
                {editingId === mentor.id ? (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }} className="overflow-hidden space-y-4">

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Company</label>
                        <input value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Domain</label>
                        <input value={editForm.domain} onChange={e => setEditForm({ ...editForm, domain: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>Tags</label>
                      <div className="flex flex-wrap gap-2">
                        {ALL_MENTOR_TAGS.map(tag => (
                          <button key={tag} onClick={() => toggleTag(tag)}
                            className={`px-3 py-1 rounded-lg text-xs border transition-all ${
                              editForm.tags.includes(tag)
                                ? 'bg-emerald-600 border-emerald-500 text-white'
                                : 'border-gray-600 text-gray-400 hover:border-emerald-500'
                            }`}>
                            {tag.replace(/_/g, ' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Description (for AI matching)</label>
                      <textarea value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                        rows={3} className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                        style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
                    </div>

                    <button onClick={() => updateMutation.mutate({ id: mentor.id, data: editForm })}
                      disabled={updateMutation.isPending}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors">
                      <Save size={14} /> {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                  </motion.div>
                ) : (
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {(mentor.mentor_metadata?.tags || []).map(t => <TagBadge key={t} tag={t} />)}
                    </div>
                    {mentor.mentor_metadata?.description && (
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{mentor.mentor_metadata.description}</p>
                    )}
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {mentor.mentor_metadata?.company && `🏢 ${mentor.mentor_metadata.company}`}
                      {mentor.mentor_metadata?.domain && ` • 💼 ${mentor.mentor_metadata.domain}`}
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
