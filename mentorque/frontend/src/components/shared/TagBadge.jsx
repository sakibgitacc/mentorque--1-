const TAG_COLORS = {
  big_tech: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  senior_developer: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  good_communication: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  tech: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  non_tech: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  ireland: 'bg-green-500/20 text-green-300 border-green-500/30',
  asks_a_lot_of_questions: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  career_coach: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  public_company: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
}

export default function TagBadge({ tag }) {
  const cls = TAG_COLORS[tag] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {tag.replace(/_/g, ' ')}
    </span>
  )
}
