import { useState } from 'react';
import api, { errorMessage } from '../api/client';

export default function NewPostForm({ onCreated }) {
  const [tekst, setTekst] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.post('/posts', { tekst });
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
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={saving}>Objavi</button>
      </form>
    </div>
  );
}