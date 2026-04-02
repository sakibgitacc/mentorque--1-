import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/shared/Sidebar'
const navItems = [
  { to: '/admin', end: true, icon: '📊', label: 'Dashboard' },
  { to: '/admin/users', icon: '👥', label: 'Manage Users' },
  { to: '/admin/mentors', icon: '🎓', label: 'Manage Mentors' },
  { to: '/admin/recommendations', icon: '🤖', label: 'AI Recommendations' },
  { to: '/admin/calls', icon: '📞', label: 'All Calls' },
]
export default function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar navItems={navItems} roleLabel="Admin" roleColor="bg-rose-500/20 text-rose-300" roleGradient="from-rose-500 to-pink-500" />
      <main className="flex-1 p-8 overflow-auto"><Outlet /></main>
    </div>
  )
}
