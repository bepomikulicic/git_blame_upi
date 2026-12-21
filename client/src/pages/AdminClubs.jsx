import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';

const ZADANI_KLUB = 'Opće';

// US8: admin dodaje, preimenuje i briše klubove.
export default function AdminClubs() {
  const [klubovi, setKlubovi] = useState([]);
  const [noviNaziv, setNoviNaziv] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const res = await api.get('/clubs');
    setKlubovi(res.data);
  }

  // Izvrši akciju, pa osvježi popis; greška sa servera prikazuje se korisniku.
  async function run(action) {
    setError('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  useEffect(() => {
    load().catch((err) => setError(errorMessage(err)));
  }, []);

  function dodaj(e) {
    e.preventDefault();
    run(async () => {
      await api.post('/clubs', { naziv: noviNaziv });
      setNoviNaziv('');
    });
  }

  function preimenuj(klub) {
    const naziv = window.prompt('Novi naziv kluba:', klub.naziv);
    if (!naziv || naziv === klub.naziv) return;
    run(() => api.put(`/clubs/${klub.id}`, { naziv }));
  }

  function obrisi(klub) {
    if (!window.confirm(`Obrisati klub "${klub.naziv}"?`)) return;
    run(() => api.delete(`/clubs/${klub.id}`));
  }

  return (
    <div className="card">
      <h2>Upravljanje klubovima</h2>
      <form onSubmit={dodaj} className="inline-form">
        <input
          placeholder="Naziv novog kluba"
          value={noviNaziv}
          onChange={(e) => setNoviNaziv(e.target.value)}
          required
        />
        <button type="submit">Dodaj klub</button>
      </form>
      {error && <p className="error">{error}</p>}
      <ul className="list">
        {klubovi.map((k) => {
          const zadani = k.naziv === ZADANI_KLUB;
          return (
            <li key={k.id}>
              <span>{k.naziv}</span>
              <span>
                <button onClick={() => preimenuj(k)} disabled={zadani}>Preimenuj</button>
                <button onClick={() => obrisi(k)} disabled={zadani}>Obriši</button>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
