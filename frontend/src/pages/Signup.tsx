
import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

interface SignupProps {
  onAuthSuccess?: () => void
  onGoogleAuth?: () => void
}

function Signup({ onAuthSuccess, onGoogleAuth }: SignupProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleSignup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    console.log('Name:', name)
    console.log('Email:', email)
    console.log('Signup form submitted!')

    onAuthSuccess?.()
  }

  const handleGoogleSignup = () => {
    onGoogleAuth?.()
  }

  return (
    <div>
      <h1>Create Account</h1>
      <p>Sign up for your Notes App</p>

      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Create password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={6}
          required
        />

        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          minLength={6}
          required
        />

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit">Sign Up</button>
      </form>

      <button type="button" onClick={handleGoogleSignup}>
        Continue with Google
      </button>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}

export default Signup
