import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [ime, setIme] = useState('');
  const [email, setEmail] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register(ime, email, lozinka);
      navigate('/prijava');
    } catch (err) {
      setError(errorMessage(err, 'Registracija nije uspjela.'));
    }
  }

  return (
    <div className="card">
      <h2>Otvori račun</h2>
      <form onSubmit={handleSubmit}>
        <label>Ime
          <input value={ime} onChange={(e) => setIme(e.target.value)} required />
        </label>
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Lozinka
          <input type="password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Registriraj se</button>
      </form>
      <p>Već imaš račun? <Link to="/prijava">Prijavi se</Link></p>
    </div>
  );
}
