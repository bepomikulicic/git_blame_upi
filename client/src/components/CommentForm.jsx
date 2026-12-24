import { useState } from 'react';
import api, { errorMessage } from '../api/client';

export default function CommentForm({ postId, onCreated }) {
  const [tekst, setTekst] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving || !tekst.trim()) return;

    setSaving(true);
    setError('');
    try {
      const res = await api.post(`/posts/${postId}/comments`, { tekst: tekst.trim() });
      onCreated(res.data.comment);
      setTekst('');
    } catch (err) {
      setError(errorMessage(err, 'Komentar nije spremljen.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Novi komentar
        <textarea value={tekst} onChange={(e) => setTekst(e.target.value)}
          disabled={saving} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={saving || !tekst.trim()}>
        {saving ? 'Slanje…' : 'Pošalji komentar'}
      </button>
    </form>
  );
}
