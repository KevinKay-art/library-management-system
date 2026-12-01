
import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  totalCopies: 1,
  genreId: '',
}

function AdminBooks() {
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('access_token')

  async function loadData() {
    try {
      setLoading(true)

      const [booksResponse, genresResponse] = await Promise.all([
        fetch(`${API_URL}/books?limit=100`),
        fetch(`${API_URL}/genres`),
      ])

      if (!booksResponse.ok || !genresResponse.ok) {
        throw new Error('Failed to load books or genres')
      }

      const booksResult = await booksResponse.json()
      const genresResult = await genresResponse.json()

      setBooks(booksResult.data || [])
      setGenres(genresResult)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const payload = {
      ...form,
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    }

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/books/${editingId}`
          : `${API_URL}/books`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Unable to save book',
        )
      }

      setMessage(editingId ? 'Book updated successfully!' : 'Book added successfully!')
      setForm(emptyForm)
      setEditingId(null)
      await loadData()
    } catch (error) {
      setMessage(error.message)
    }
  }

  function handleEdit(book) {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      totalCopies: book.totalCopies,
      genreId: String(book.genreId),
    })
    setMessage('')
  }

  async function handleDelete(bookId) {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/books/${bookId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete book')
      }

      setMessage('Book deleted successfully!')
      await loadData()
    } catch (error) {
      setMessage(error.message)
    }
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
    setMessage('')
  }

  return (
    <main>
      <h1>Manage Books</h1>
      <p>Add, update and remove books from the library catalogue.</p>

      <h2>{editingId ? 'Edit Book' : 'Add New Book'}</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={200}
          required
        />

        <label htmlFor="author">Author</label>
        <input
          id="author"
          name="author"
          value={form.author}
          onChange={handleChange}
          maxLength={150}
          required
        />

        <label htmlFor="isbn">ISBN</label>
        <input
          id="isbn"
          name="isbn"
          value={form.isbn}
          onChange={handleChange}
          maxLength={20}
          required
        />

        <label htmlFor="totalCopies">Total Copies</label>
        <input
          id="totalCopies"
          name="totalCopies"
          type="number"
          min="1"
          value={form.totalCopies}
          onChange={handleChange}
          required
        />

        <label htmlFor="genreId">Genre</label>
        <select
          id="genreId"
          name="genreId"
          value={form.genreId}
          onChange={handleChange}
          required
        >
          <option value="">Select a genre</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <button type="submit">
          {editingId ? 'Update Book' : 'Add Book'}
        </button>

        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      {message && <p role="status">{message}</p>}

      <h2>Book Catalogue</h2>

      {loading ? (
        <p>Loading books...</p>
      ) : books.length === 0 ? (
        <p>No books found.</p>
      ) : (
        <div>
          {books.map((book) => (
            <article key={book.id}>
              <h3>{book.title}</h3>
              <p>Author: {book.author}</p>
              <p>ISBN: {book.isbn}</p>
              <p>Total copies: {book.totalCopies}</p>
              <p>Genre: {book.genre?.name || book.genreId}</p>

              <button type="button" onClick={() => handleEdit(book)}>
                Edit
              </button>

              <button type="button" onClick={() => handleDelete(book.id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default AdminBooks
