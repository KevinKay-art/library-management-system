
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

function BookDetail() {
  const { id } = useParams()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [reviews, setReviews] = useState([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingReviewId, setEditingReviewId] = useState(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState('')

  const token = localStorage.getItem('access_token')
  const currentUserId = token
  ? JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub
  : null

  async function fetchReviews() {
    try {
      const response = await fetch(`${API_URL}/reviews/book/${id}`)

      if (!response.ok) {
        throw new Error('Failed to fetch reviews')
      }

      const data = await response.json()

      setReviews(data.reviews)
      setAverageRating(data.averageRating)
      setTotalReviews(data.totalReviews)
    } catch (err) {
      setReviewMessage(err.message)
    }
  }

  useEffect(() => {
    async function fetchBook() {
      try {
        const response = await fetch(`${API_URL}/books/${id}`)

        if (!response.ok) {
          throw new Error('Failed to fetch book details')
        }

        const data = await response.json()
        setBook(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchBook()
    fetchReviews()
  }, [id])

  async function handleReviewSubmit(event) {
    event.preventDefault()
    setReviewMessage('')
    setSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/reviews/book/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: Number(rating),
          comment,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Failed to submit review',
        )
      }

      setComment('')
      setRating(5)
      setReviewMessage('Your review was submitted successfully!')
      await fetchReviews()
    } catch (err) {
      setReviewMessage(err.message)
    } finally {
      setSubmitting(false)
    }
  }
async function handleReviewUpdate(reviewId) {
  setReviewMessage('')
  async function handleReviewDelete(reviewId) {
  const confirmed = window.confirm('Are you sure you want to delete this review?')

  if (!confirmed) return

  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete review')
    }

    setReviewMessage('Review deleted successfully!')
    await fetchReviews()
  } catch (err) {
    setReviewMessage(err.message)
  }
}
function startEditing(review) {
  setEditingReviewId(review.id)
  setEditRating(review.rating)
  setEditComment(review.comment || '')
}

  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        rating: Number(editRating),
        comment: editComment,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update review')
    }

    setEditingReviewId(null)
    setReviewMessage('Review updated successfully!')
    await fetchReviews()
  } catch (err) {
    setReviewMessage(err.message)
  }
}
async function handleReviewDelete(reviewId) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this review?',
  )

  if (!confirmed) return

  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.message || 'Failed to delete review')
    }

    setReviewMessage('Review deleted successfully!')
    await fetchReviews()
  } catch (err) {
    setReviewMessage(err.message)
  }
}
const hasReviewed = reviews.some(
  (review) => Number(review.userId) === Number(currentUserId),
)
function startEditing(review) {
  setEditingReviewId(review.id)
  setEditRating(review.rating)
  setEditComment(review.comment || '')
}
  if (loading) return <p>Loading book details...</p>
  if (error) return <p>Error: {error}</p>
  if (!book) return <p>Book not found.</p>

  return (
    <div className="book-detail">
      <Link to="/">Back to Books</Link>

      <h1>{book.title}</h1>
      <p>Author: {book.author}</p>
      <p>ISBN: {book.isbn}</p>
      <p>Genre: {book.genre?.name || 'Uncategorized'}</p>
      <p>Published Year: {book.publishedYear}</p>
      <p>Total Copies: {book.totalCopies}</p>
      <p>Available Copies: {book.availableCopies}</p>

      <hr />

      <section>
        <h2>Book Reviews & Ratings</h2>
        <p>Average Rating: {averageRating} / 5 ⭐</p>
        <p>Total Reviews: {totalReviews}</p>

        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review this book!</p>
        ) : (
         reviews.map((review) => (
  <article key={review.id}>
    <h3>{review.user?.name || 'Library Member'}</h3>

    {editingReviewId === review.id ? (
      <div>
        <select
          value={editRating}
          onChange={(event) => setEditRating(event.target.value)}
        >
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Very Good</option>
          <option value="3">3 - Good</option>
          <option value="2">2 - Fair</option>
          <option value="1">1 - Poor</option>
        </select>

        <textarea
          value={editComment}
          onChange={(event) => setEditComment(event.target.value)}
          maxLength={1000}
          rows={4}
        />

        <button onClick={() => handleReviewUpdate(review.id)}>
          Save Changes
        </button>

        <button onClick={() => setEditingReviewId(null)}>
          Cancel
        </button>
      </div>
    ) : (
      <div>
        <p>Rating: {review.rating} / 5 ⭐</p>
        <p>{review.comment || 'No comment provided.'}</p>

        {token && Number(review.userId) === Number(currentUserId) && (
          <>
            <button onClick={() => startEditing(review)}>
              Edit
            </button>

            <button onClick={() => handleReviewDelete(review.id)}>
              Delete
            </button>
          </>
        )}
      </div>
    )}

      <hr />
  </article>
))
        )}


{token ? (
  hasReviewed ? (
    <p>
      You have already reviewed this book. You can edit or delete your review above.
    </p>
  ) : (
    <form onSubmit={handleReviewSubmit}>
      <label htmlFor="rating">Your Rating</label>
      <select
        id="rating"
        value={rating}
        onChange={(event) => setRating(event.target.value)}
      >
        <option value="5">5 - Excellent</option>
        <option value="4">4 - Very Good</option>
        <option value="3">3 - Good</option>
        <option value="2">2 - Fair</option>
        <option value="1">1 - Poor</option>
      </select>

      <label htmlFor="comment">Your Comment</label>
      <textarea
        id="comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={1000}
        rows={4}
        placeholder="Share your thoughts about this book..."
      />

      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  )
) : (
  <p>
    Please <Link to="/login">log in</Link> to submit a review.
  </p>
)}

{reviewMessage && <p role="status">{reviewMessage}</p>}


        {reviewMessage && <p role="status">{reviewMessage}</p>}
      </section>
    </div>
  )
}

export default BookDetail
