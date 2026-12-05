import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function NoteEditor() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const navigate = useNavigate()

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    console.log('Title:', title)
    console.log('Content:', content)
    navigate('/dashboard')
  }

  return (
    <div>
      <h1>Create New Note</h1>
      <form onSubmit={handleSave}>
        <input
          type="text"
          placeholder="Enter note title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        <textarea
          placeholder="Write your note here..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
        />
        <button type="submit">Save Note</button>
        <button type="button" onClick={() => navigate('/dashboard')}>
          Cancel
        </button>
      </form>
    </div>
  )
}

export default NoteEditor
