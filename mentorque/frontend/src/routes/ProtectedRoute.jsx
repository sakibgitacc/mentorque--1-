import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login/user" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectMap = { admin: '/admin', mentor: '/mentor', user: '/user' }
    return <Navigate to={redirectMap[user.role] || '/'} replace />
  }

  return children
}

export default ProtectedRoute
