import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, lozinka);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Prijava nije uspjela.'));
    }
  }

  return (
    <div className="card">
      <h2>Prijava</h2>
      <form onSubmit={handleSubmit}>
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Lozinka
          <input type="password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Prijavi se</button>
      </form>
      <p>Nemaš račun? <Link to="/registracija">Registriraj se</Link></p>
    </div>
  );
}
