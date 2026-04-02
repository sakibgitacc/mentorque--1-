import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/shared/Sidebar'
const navItems = [
  { to: '/mentor', end: true, icon: '🏠', label: 'Dashboard' },
  { to: '/mentor/availability', icon: '📅', label: 'My Availability' },
]
export default function MentorLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar navItems={navItems} roleLabel="Mentor" roleColor="bg-emerald-500/20 text-emerald-300" roleGradient="from-emerald-500 to-teal-500" />
      <main className="flex-1 p-8 overflow-auto"><Outlet /></main>
    </div>
  )
}
