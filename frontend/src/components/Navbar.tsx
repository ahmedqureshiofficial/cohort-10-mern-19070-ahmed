import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()

  return (
    <nav>
      <h2>Notes App</h2>
      <div>
        <Link to="/dashboard">Dashboard</Link>
        {' | '}
        <Link to="/profile">Profile</Link>
        {' | '}
        <button onClick={() => navigate('/login')}>Logout</button>
      </div>
    </nav>
  )
}

export default Navbar
