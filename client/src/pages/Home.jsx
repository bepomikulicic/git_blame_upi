import { useAuth } from '../context/AuthContext';

// Privremena početna stranica; E2 (Bepo) je zamjenjuje popisom objava.
export default function Home() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2>Dobrodošao, {user.ime}</h2>
      <p>Popis objava dolazi uz epic E2.</p>
    </div>
  );
}
