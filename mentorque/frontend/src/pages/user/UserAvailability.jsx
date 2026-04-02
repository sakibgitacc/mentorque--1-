import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Plus, Clock, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { availabilityApi } from '../../services/index'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const TIME_SLOTS = [
  '06:00','07:00','08:00','09:00','10:00','11:00',
  '12:00','13:00','14:00','15:00','16:00','17:00',
  '18:00','19:00','20:00','21:00','22:00'
]

export default function AvailabilityPage() {
  const qc = useQueryClient()
  const [selectedDay, setSelectedDay] = useState(0)
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('17:00')
  const [showForm, setShowForm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['my-availability'],
    queryFn: availabilityApi.getMySlots,
  })

  const addMutation = useMutation({
    mutationFn: (slots) => availabilityApi.addSlots(slots),
    onSuccess: () => {
      qc.invalidateQueries(['my-availability'])
      toast.success('Availability added!')
      setShowForm(false)
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to add'),
  })

  const deleteMutation = useMutation({
    mutationFn: availabilityApi.deleteSlot,
    onSuccess: () => { qc.invalidateQueries(['my-availability']); toast.success('Removed') },
  })

  const slots = data?.data || []

  const handleAdd = () => {
    if (startTime >= endTime) { toast.error('End time must be after start'); return }
    addMutation.mutate([{ day_of_week: selectedDay, start_time: startTime, end_time: endTime, is_recurring: true }])
  }

  const slotsForDay = (dayIdx) => slots.filter(s => s.day_of_week === dayIdx)
  const totalSlots = slots.length

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">My Availability</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Set your weekly recurring schedule • {totalSlots} slot{totalSlots !== 1 ? 's' : ''} set
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all">
          <Plus size={16} /> Add Slot
        </button>
      </motion.div>

      {/* Add Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }} className="overflow-hidden mb-6">
            <div className="glass rounded-2xl p-6">
              <h3 className="font-semibold mb-5 flex items-center gap-2">
                <Clock size={16} className="text-indigo-400" /> Add New Time Slot
              </h3>

              {/* Day picker */}
              <div className="mb-5">
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>SELECT DAY</label>
                <div className="grid grid-cols-7 gap-2">
                  {DAY_SHORT.map((d, i) => (
                    <button key={i} onClick={() => setSelectedDay(i)}
                      className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                        selectedDay === i
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                          : 'text-gray-400 hover:text-white'
                      }`}
                      style={{ background: selectedDay === i ? '' : 'var(--bg-hover)' }}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time picker */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>START TIME</label>
                  <select value={startTime} onChange={e => setStartTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>END TIME</label>
                  <select value={endTime} onChange={e => setEndTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Preview */}
              <div className="mb-5 p-3 rounded-xl flex items-center gap-2 text-sm"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <CheckCircle size={14} className="text-indigo-400" />
                <span style={{ color: 'var(--text-secondary)' }}>
                  Every <span className="text-white font-medium">{DAYS[selectedDay]}</span> from{' '}
                  <span className="text-white font-medium">{startTime}</span> to{' '}
                  <span className="text-white font-medium">{endTime}</span>
                </span>
              </div>

              <div className="flex gap-3">
                <button onClick={handleAdd} disabled={addMutation.isPending}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all disabled:opacity-50">
                  {addMutation.isPending ? 'Saving...' : 'Save Slot'}
                </button>
                <button onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)' }}>
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weekly Grid - Cal.com style */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-16 rounded-2xl animate-pulse" style={{ background: 'var(--bg-card)' }} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {DAYS.map((day, idx) => {
            const daySlots = slotsForDay(idx)
            const isToday = new Date().getDay() === (idx + 1) % 7
            return (
              <motion.div key={idx}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`rounded-2xl p-4 transition-all ${
                  daySlots.length > 0 ? 'glass' : ''
                }`}
                style={{
                  background: daySlots.length === 0 ? 'var(--bg-secondary)' : '',
                  border: `1px solid ${daySlots.length > 0 ? 'var(--border)' : 'transparent'}`,
                  opacity: daySlots.length === 0 ? 0.6 : 1,
                }}>
                <div className="flex items-center gap-4">
                  {/* Day label */}
                  <div className="w-32 flex-shrink-0 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${daySlots.length > 0 ? 'bg-indigo-500' : 'bg-gray-600'}`} />
                    <div>
                      <p className={`text-sm font-semibold ${isToday ? 'text-indigo-400' : ''}`}>
                        {day} {isToday && <span className="text-xs text-indigo-400">(today)</span>}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {daySlots.length === 0 ? 'Unavailable' : `${daySlots.length} slot${daySlots.length > 1 ? 's' : ''}`}
                      </p>
                    </div>
                  </div>

                  {/* Slots */}
                  <div className="flex flex-wrap gap-2 flex-1">
                    {daySlots.length === 0 ? (
                      <button onClick={() => { setSelectedDay(idx); setShowForm(true) }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-dashed transition-all hover:border-indigo-500 hover:text-indigo-400"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                        + Add slot
                      </button>
                    ) : (
                      daySlots.map(slot => (
                        <div key={slot.id}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium group"
                          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc' }}>
                          <Clock size={11} />
                          {slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}
                          <button onClick={() => deleteMutation.mutate(slot.id)}
                            className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all ml-1">
                            <Trash2 size={11} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && slots.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="mt-6 glass rounded-2xl p-8 text-center">
          <p className="text-3xl mb-3">📅</p>
          <p className="font-medium mb-1">No availability set yet</p>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            Add your weekly slots so admin can match you with a mentor
          </p>
          <button onClick={() => setShowForm(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all">
            Add First Slot
          </button>
        </motion.div>
      )}
    </div>
  )
}
