import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/shared/Sidebar'
const navItems = [
  { to: '/user', end: true, icon: '🏠', label: 'Dashboard' },
  { to: '/user/availability', icon: '📅', label: 'My Availability' },
  { to: '/user/profile', icon: '👤', label: 'My Profile' },
]
export default function UserLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar navItems={navItems} roleLabel="User" roleColor="bg-violet-500/20 text-violet-300" roleGradient="from-violet-500 to-indigo-500" />
      <main className="flex-1 p-8 overflow-auto"><Outlet /></main>
    </div>
  )
}
