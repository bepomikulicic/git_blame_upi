import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function ClubChips() {
  const [klubovi, setKlubovi] = useState([]);

  useEffect(() => {
    api.get('/clubs')
      .then((res) => setKlubovi(res.data))
      .catch(() => setKlubovi([]));
  }, []);

  return (
    <div className="chips">
      <Link to="/">Sve objave</Link>
      {klubovi.map((k) => <Link key={k.id} to={`/klubovi/${k.id}`}>{k.naziv}</Link>)}
    </div>
  );
}