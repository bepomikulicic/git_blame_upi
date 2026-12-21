import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/prijava');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">Studentska mreža</Link>
      <div className="nav-links">
        {user ? (
          <>
            {user.uloga === 'ADMIN' && <Link to="/admin/klubovi">Klubovi (admin)</Link>}
            <span>{user.ime}</span>
            <button onClick={handleLogout}>Odjava</button>
          </>
        ) : (
          <>
            <Link to="/prijava">Prijava</Link>
            <Link to="/registracija">Registracija</Link>
          </>
        )}
      </div>
    </nav>
  );
}
