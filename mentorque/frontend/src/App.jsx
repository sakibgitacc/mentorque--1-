import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/auth/LoginPage'

// User Pages
import UserLayout from './pages/user/UserLayout'
import UserDashboard from './pages/user/UserDashboard'
import UserAvailability from './pages/user/UserAvailability'
import UserProfile from './pages/user/UserProfile'

// Mentor Pages
import MentorLayout from './pages/mentor/MentorLayout'
import MentorDashboard from './pages/mentor/MentorDashboard'
import MentorAvailability from './pages/mentor/MentorAvailability'

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageUsers from './pages/admin/ManageUsers'
import ManageMentors from './pages/admin/ManageMentors'
import Recommendations from './pages/admin/Recommendations'
import AllCalls from './pages/admin/AllCalls'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/login" element={<Navigate to="/login/user" replace />} />
        <Route path="/login/:role" element={<LoginPage />} />

        {/* USER ROUTES */}
        <Route path="/user" element={
          <ProtectedRoute allowedRoles={['user']}>
            <UserLayout />
          </ProtectedRoute>
        }>
          <Route index element={<UserDashboard />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="availability" element={<UserAvailability />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        {/* MENTOR ROUTES */}
        <Route path="/mentor" element={
          <ProtectedRoute allowedRoles={['mentor']}>
            <MentorLayout />
          </ProtectedRoute>
        }>
          <Route index element={<MentorDashboard />} />
          <Route path="dashboard" element={<MentorDashboard />} />
          <Route path="availability" element={<MentorAvailability />} />
        </Route>

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="mentors" element={<ManageMentors />} />
          <Route path="recommendations" element={<Recommendations />} />
          <Route path="calls" element={<AllCalls />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
