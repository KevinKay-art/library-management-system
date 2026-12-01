
import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function AdminBorrowRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('access_token')

  async function loadRequests() {
    try {
      setLoading(true)

      const response = await fetch(`${API_URL}/borrow-requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load borrow requests')
      }

      setRequests(data)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  async function updateRequest(requestId, action) {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this request?`,
    )

    if (!confirmed) return

    try {
      setMessage('')

      const response = await fetch(
        `${API_URL}/borrow-requests/${requestId}/${action}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${action} request`)
      }

      setMessage(`Request ${action}d successfully!`)
      await loadRequests()
    } catch (error) {
      setMessage(error.message)
    }
  }

  if (loading) {
    return <p>Loading borrow requests...</p>
  }

  return (
    <main>
      <h1>Manage Borrow Requests</h1>
      <p>Review and manage members' borrowing requests.</p>

      {message && <p role="status">{message}</p>}

      {requests.length === 0 ? (
        <p>No borrowing requests found.</p>
      ) : (
        requests.map((request) => (
          <article key={request.id}>
            <h2>Request #{request.id}</h2>

            <p>
              <strong>Borrower:</strong> {request.user?.name || 'Unknown'}
            </p>

            <p>
              <strong>Email:</strong> {request.user?.email || 'N/A'}
            </p>

            <p>
              <strong>Status:</strong> {request.status}
            </p>

            <p>
              <strong>Requested books:</strong>
            </p>

            <ul>
              {request.items?.map((item) => (
                <li key={item.id}>
                  {item.book?.title || 'Unknown book'}
                </li>
              ))}
            </ul>

            {request.dueDate && (
              <p>
                <strong>Due date:</strong>{' '}
                {new Date(request.dueDate).toLocaleDateString()}
              </p>
            )}

            {request.returnDate && (
              <p>
                <strong>Return date:</strong>{' '}
                {new Date(request.returnDate).toLocaleDateString()}
              </p>
            )}

            <p>
              <strong>Fine:</strong> KSh {request.fineAmount || '0'}
            </p>

            {request.status === 'PENDING' && (
              <>
                <button
                  type="button"
                  onClick={() => updateRequest(request.id, 'approve')}
                >
                  Approve
                </button>

                <button
                  type="button"
                  onClick={() => updateRequest(request.id, 'reject')}
                >
                  Reject
                </button>
              </>
            )}

            {request.status === 'BORROWED' && (
              <button
                type="button"
                onClick={() => updateRequest(request.id, 'return')}
              >
                Mark as Returned
              </button>
            )}
          </article>
        ))
      )}
    </main>
  )
}

export default AdminBorrowRequests
