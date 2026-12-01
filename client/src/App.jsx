
import { Routes, Route } from 'react-router-dom'
import { ReadingListProvider } from './context/ReadingListContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'
import ReadingListPage from './pages/ReadingListPage'
import AdminBooks from './pages/AdminBooks'
import AdminBorrowRequests from './pages/AdminBorrowRequests'
import AdminBookings from './pages/AdminBookings'

function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route
          path="/admin/books"
  element={
    <ProtectedRoute librarianOnly>
      <AdminBooks />
    </ProtectedRoute>
  }
/>

        <Route
          path="/spaces/book"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
  path="/admin/borrow-requests"
  element={
    <ProtectedRoute librarianOnly>
      <AdminBorrowRequests />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/bookings"
  element={
    <ProtectedRoute librarianOnly>
      <AdminBookings />
    </ProtectedRoute>
  }
/>
      </Routes>
    </ReadingListProvider>
  )
}

export default App
