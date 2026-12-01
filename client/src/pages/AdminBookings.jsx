import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('access_token')

  useEffect(() => {
    async function loadBookings() {
      try {
        const response = await fetch(`${API_URL}/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load bookings')
        }

        setBookings(data)
      } catch (error) {
        setMessage(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [token])

  function formatDate(value) {
    if (!value) return 'N/A'

    return new Date(value).toLocaleString()
  }

  return (
    <main>
      <h1>Manage Space Bookings</h1>
      <p>View and monitor all library space bookings.</p>

      {message && <p role="alert">{message}</p>}

      {loading ? (
        <p>Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        bookings.map((booking) => (
          <article key={booking.id}>
            <h2>Booking #{booking.id}</h2>

            <p>
              <strong>Member:</strong>{' '}
              {booking.user?.name || 'Unknown'}
            </p>

            <p>
              <strong>Email:</strong>{' '}
              {booking.user?.email || 'N/A'}
            </p>

            <p>
              <strong>Space:</strong>{' '}
              {booking.space?.name || 'Unknown'}
            </p>

            <p>
              <strong>Start:</strong> {formatDate(booking.startAt)}
            </p>

            <p>
              <strong>End:</strong> {formatDate(booking.endAt)}
            </p>

            <p>
              <strong>Status:</strong> {booking.status}
            </p>

            <p>
              <strong>Created:</strong> {formatDate(booking.createdAt)}
            </p>
          </article>
        ))
      )}
    </main>
  )
}

export default AdminBookings