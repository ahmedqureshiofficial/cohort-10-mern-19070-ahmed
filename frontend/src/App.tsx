
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import NoteEditor from './pages/NoteEditor'
import Profile from './pages/Profile'
import Signup from './pages/Signup'

function AppRoutes() {
  const navigate = useNavigate()

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={
          <Login
            onLoginSuccess={() => navigate('/dashboard')}
            onGoogleLogin={() => navigate('/dashboard')}
            onSwitchToSignup={() => navigate('/signup')}
          />
        }
      />

      <Route
        path="/signup"
        element={
          <Signup
            onAuthSuccess={() => navigate('/dashboard')}
            onGoogleAuth={() => navigate('/dashboard')}
          />
        }
      />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/note-editor" element={<NoteEditor />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
