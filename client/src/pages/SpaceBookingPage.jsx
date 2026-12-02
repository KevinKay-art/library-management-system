
import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [space, setSpace] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function fetchSpaces() {
      try {
        const response = await fetch(`${API_URL}/spaces`)

        if (!response.ok) {
          throw new Error('Could not load library spaces.')
        }

        const data = await response.json()
        setSpaces(data)
      } catch (error) {
        setMessage(error.message)
      }
    }

    fetchSpaces()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const startAt = new Date(`${date}T${startTime}`)
    const endAt = new Date(`${date}T${endTime}`)

    if (endAt <= startAt) {
      setMessage('End time must be later than start time.')
      return
    }

    if (startAt <= new Date()) {
      setMessage('Please select a future booking time.')
      return
    }

    const token = localStorage.getItem('access_token')

    if (!token) {
      setMessage('Please log in before submitting a booking.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(space),
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Booking could not be submitted.',
        )
      }

      setMessage('Your booking has been submitted successfully.')
      setSpace('')
      setDate('')
      setStartTime('')
      setEndTime('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="booking-page">
      <h1>Book a Library Space</h1>
      <p>Select a space and choose your preferred booking time.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="space">Select Space</label>
        <select
          id="space"
          value={space}
          onChange={(event) => setSpace(event.target.value)}
          required
        >
          <option value="">Choose a space</option>
          {spaces.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <label htmlFor="date">Booking Date</label>
        <input
          id="date"
          type="date"
          min={new Date().toLocaleDateString('en-CA')}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />

        <label htmlFor="startTime">Start Time</label>
        <input
          id="startTime"
          type="time"
          value={startTime}
          onChange={(event) => setStartTime(event.target.value)}
          required
        />

        <label htmlFor="endTime">End Time</label>
        <input
          id="endTime"
          type="time"
          value={endTime}
          onChange={(event) => setEndTime(event.target.value)}
          required
        />

        <button type="submit" disabled={loading || spaces.length === 0}>
          {loading ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
    </main>
  )
}

export default SpaceBookingPage
