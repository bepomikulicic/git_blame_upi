import { useState } from 'react';
import api, { errorMessage } from '../api/client';

export default function LikeButton({ post }) {
  const [broj, setBroj] = useState(post.brojOznaka);
  // Iz ukupnog broja većeg od nule ne znamo tko je označio objavu.
  const [oznaceno, setOznaceno] = useState(post.oznacioSam ?? (broj === 0 ? false : null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function changeLike(dodaj) {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const url = `/posts/${post.id}/like`;
      const res = dodaj ? await api.post(url) : await api.delete(url);
      setBroj(res.data.brojOznaka);
      setOznaceno(dodaj);
    } catch (err) {
      setError(errorMessage(err, 'Promjena oznake nije spremljena.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {oznaceno !== true && (
        <button type="button" disabled={saving} onClick={() => changeLike(true)}>
          Sviđa mi se
        </button>
      )}
      {oznaceno !== false && (
        <button type="button" disabled={saving} onClick={() => changeLike(false)}>
          Ukloni oznaku
        </button>
      )}
      <small aria-live="polite">Broj oznaka sviđanja: {broj}</small>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
