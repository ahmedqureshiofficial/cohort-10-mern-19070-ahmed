import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import NoteCard from '../components/NoteCard'

interface Note {
  id: number
  title: string
  content: string
}

function Dashboard() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState<Note[]>([
    { id: 1, title: 'My First Note', content: 'I am learning React.' },
    { id: 2, title: 'My Second Note', content: 'Today I learned about props.' },
    { id: 3, title: 'My Third Note', content: 'I am building a Notes App.' },
  ])

  const handleDelete = (id: number) => {
    setNotes((currentNotes) => currentNotes.filter((note) => note.id !== id))
  }

  return (
    <div>
      <Navbar />
      <h1>My Notes</h1>
      <button onClick={() => navigate('/note-editor')}>
        + Create New Note
      </button>
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          title={note.title}
          content={note.content}
          onEdit={() => console.log('Edit:', note.id)}
          onDelete={() => handleDelete(note.id)}
        />
      ))}
    </div>
  )
}

export default Dashboard
