import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';

export default function NewPostForm({ onCreated }) {
  const [tekst, setTekst] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [klub, setKlub] = useState('');
  const [klubovi, setKlubovi] = useState([]);

  useEffect(() => {
    api.get('/clubs')
      .then((res) => setKlubovi(res.data.filter((k) => k.naziv !== 'Opće')))
      .catch((err) => setError(errorMessage(err, 'Klubovi se ne mogu učitati.')));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.post('/posts', { tekst, klub });
      onCreated(res.data.post);
      setTekst('');
    } catch (err) {
      setError(errorMessage(err, 'Objava nije spremljena.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <form onSubmit={handleSubmit}>
        <label>Nova objava
          <textarea value={tekst} onChange={(e) => setTekst(e.target.value)} required />
        </label>
        <label>Klub
          <select value={klub} onChange={(e) => setKlub(e.target.value)}>
            <option value="">Opće</option>
            {klubovi.map((k) => <option key={k.id} value={k.id}>{k.naziv}</option>)}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={saving}>Objavi</button>
      </form>
    </div>
  );
}