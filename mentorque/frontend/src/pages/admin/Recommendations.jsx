import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'
import { usersApi, recommendationsApi, availabilityApi, callsApi } from '../../services/index'
import TagBadge from '../../components/shared/TagBadge'

const CALL_TYPES = [
  { value: 'resume_revamp', label: '📄 Resume Revamp' },
  { value: 'job_market_guidance', label: '🌐 Job Market Guidance' },
  { value: 'mock_interview', label: '🎯 Mock Interview' },
]

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

export default function Recommendations() {

  const [selectedUser, setSelectedUser] = useState('')
  const [callType, setCallType] = useState('')
  const [recs, setRecs] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedMentor, setSelectedMentor] = useState(null)
  const [filterTag, setFilterTag] = useState('')

  const [overlapSlots, setOverlapSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [overlapLoading, setOverlapLoading] = useState(false)

  const { user } = useAuthStore()
  const currentUserId = selectedUser || user?.id

  const { data: usersData } = useQuery({
    queryKey: ['all-users'],
    queryFn: usersApi.getAllUsers
  })
  const users = usersData?.data || []

  const getRecommendations = async () => {
    if (!selectedUser || !callType) {
      toast.error('Select user and call type')
      return
    }

    setLoading(true)
    setRecs(null)

    try {
      const res = await recommendationsApi.get(selectedUser, callType)
      setRecs(res.data)
    } catch {
      toast.error('Failed to get recommendations')
    } finally {
      setLoading(false)
    }
  }

  const getColor = (score) => {
    if (score > 80) return "text-green-400"
    if (score > 60) return "text-yellow-400"
    return "text-red-400"
  }

  // 🔥 CHECK AVAILABILITY
  const handleCheckOverlap = async (mentor) => {
    setSelectedMentor(mentor)
    setOverlapLoading(true)
    setOverlapSlots([])
    setSelectedSlot(null)

    try {
      const res = await availabilityApi.getOverlap(currentUserId, mentor.id)
      setOverlapSlots(Array.isArray(res.data) ? res.data : [])
    } catch {
      toast.error("Overlap failed")
    } finally {
      setOverlapLoading(false)
    }
  }

  // 🔥 BOOK CALL
  const bookMutation = useMutation({
    mutationFn: callsApi.bookCall,
    onSuccess: (data) => {
      toast.success("✅ Call booked successfully")

      // 🔥 NEW: Meet link open
      if (data?.meetLink) {
        window.open(data.meetLink, "_blank")
      }

      setSelectedSlot(null)
      setSelectedMentor(null)
      setOverlapSlots([])
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Booking failed")
    },
  })

  // 🔥 FIXED DATE
  const handleBook = () => {

    if (!selectedSlot || !selectedMentor) return

    const [hour, minute] = selectedSlot.start_time.split(':').map(Number)

    const scheduledAt = new Date()
    const today = new Date()

    let diff = selectedSlot.day_of_week - today.getDay()
    if (diff < 0) diff += 7

    scheduledAt.setDate(today.getDate() + diff)
    scheduledAt.setHours(hour, minute, 0, 0)

    bookMutation.mutate({
      userId: currentUserId,
      mentorId: selectedMentor.id,
      callType,
      scheduledAt: scheduledAt.toISOString(),
      durationMins: 60,
    })
  }

  return (
    <div className="min-h-screen p-6 text-white bg-[#020617]">

      <h1 className="text-3xl font-bold mb-6">🚀 AI Mentor Recommendation</h1>

      {/* SELECT */}
      <div className="flex gap-4 mb-4">
        <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}
          className="px-4 py-2 bg-slate-900 rounded">
          <option value="">Select User</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>

        <select value={callType} onChange={(e) => setCallType(e.target.value)}
          className="px-4 py-2 bg-slate-900 rounded">
          <option value="">Call Type</option>
          {CALL_TYPES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>

        <button onClick={getRecommendations}
          className="bg-indigo-500 px-4 py-2 rounded">
          Get Recommendations
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {/* AI */}
      {recs?.aiInsight && (
        <div className="mb-4 p-3 bg-indigo-900 rounded">
          🤖 {recs.aiInsight}
        </div>
      )}

      {/* RESULTS */}
      <div className="space-y-4">
        {recs?.recommendations.map((rec, i) => {

          const percent = (rec.score * 100).toFixed(0)

          return (
            <motion.div key={rec.mentor.id}
              className="p-5 bg-[#0f172a] rounded-2xl border border-slate-800">

              {/* HEADER */}
              <div className="flex justify-between">
                <div>
                  <h2 className="text-lg font-bold">
                    {rec.mentor.name}
                  </h2>
                  <p className="text-sm text-gray-400">
                    {rec.mentor.mentor_metadata?.company} • {rec.mentor.mentor_metadata?.domain}
                  </p>
                </div>

                <div className={`font-bold ${getColor(percent)}`}>
                  {percent}%
                </div>
              </div>

              {/* TAGS */}
              <div className="mt-2 flex gap-2 flex-wrap">
                {(rec.mentor.mentor_metadata?.tags || []).map(t => (
                  <TagBadge key={t} tag={t} />
                ))}
              </div>

              {/* BUTTON */}
              <button
                onClick={() => handleCheckOverlap(rec.mentor)}
                className="mt-4 bg-indigo-500 px-4 py-2 rounded">
                Check availability →
              </button>

              {/* 🔥 AVAILABILITY */}
              {selectedMentor?.id === rec.mentor.id && (
                <div className="mt-6 p-6 rounded-3xl bg-black border border-indigo-500">

                  <div className="flex justify-between mb-4">
                    <h3 className="text-xl font-semibold">Common Availability</h3>
                    <span className="text-green-400">{overlapSlots.length} slot found</span>
                  </div>

                  {/* 🔥 UPDATED SLOT UI */}
                  <div className="grid grid-cols-2 gap-4 mb-4">

                    {overlapSlots.map((slot, i) => {

                      const isBooked = slot.isBooked || false

                      return (
                        <div
                          key={i}
                          onClick={() => !isBooked && setSelectedSlot(slot)}
                          className={`cursor-pointer p-5 rounded-xl border transition-all duration-300 ${
                            isBooked
                              ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                              : selectedSlot === slot
                              ? 'bg-indigo-600 border-indigo-400 scale-105'
                              : 'bg-slate-900 border-slate-700 hover:border-indigo-400 hover:scale-105'
                          }`}
                        >
                          <p className="text-gray-400 text-xs">
                            {DAYS[slot.day_of_week]}
                          </p>

                          <p className="text-xl font-bold">
                            {slot.start_time}
                          </p>

                          <p className="text-xs text-gray-500">
                            {slot.end_time || "60 mins"}
                          </p>

                          {isBooked && (
                            <p className="text-red-400 text-xs mt-1">Booked</p>
                          )}
                        </div>
                      )
                    })}

                  </div>

                  {/* BOOK PANEL */}
                  {selectedSlot && (
                    <div className="bg-[#020617] p-5 rounded-xl space-y-4">

                      <div className="grid grid-cols-2 gap-4">

                        <div className="bg-slate-800 p-3 rounded">
                          <p className="text-xs text-gray-400">USER</p>
                          <p>{users.find(u => u.id === currentUserId)?.name}</p>
                        </div>

                        <div className="bg-slate-800 p-3 rounded">
                          <p className="text-xs text-gray-400">MENTOR</p>
                          <p>{selectedMentor.name}</p>
                        </div>

                        <div className="bg-slate-800 p-3 rounded">
                          <p className="text-xs text-gray-400">CALL TYPE</p>
                          <p>{callType}</p>
                        </div>

                        <div className="bg-slate-800 p-3 rounded">
                          <p className="text-xs text-gray-400">SLOT</p>
                          <p>{DAYS[selectedSlot.day_of_week]} {selectedSlot.start_time}</p>
                        </div>

                      </div>

                      <textarea
                        placeholder="Write a note..."
                        className="w-full p-3 bg-slate-800 rounded"
                      />

                      <button
                        onClick={handleBook}
                        className="w-full bg-green-500 py-3 rounded-xl">
                        {bookMutation.isLoading ? "Booking..." : "✅ Confirm Booking"}
                      </button>

                    </div>
                  )}

                </div>
              )}

            </motion.div>
          )
        })}
      </div>

    </div>
  )
}