
import { Navigate, useLocation } from 'react-router-dom'

function ProtectedRoute({ children, librarianOnly = false }) {
  const token = localStorage.getItem('access_token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const location = useLocation()

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  if (librarianOnly && user?.role !== 'LIBRARIAN') {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
