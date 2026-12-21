import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Neprijavljeni student se preusmjerava na prijavu.
// Uz adminOnly stranicu smije vidjeti samo admin (student se vraća na početnu).
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p>Učitavanje…</p>;
  if (!user) return <Navigate to="/prijava" state={{ from: location }} replace />;
  if (adminOnly && user.uloga !== 'ADMIN') return <Navigate to="/" replace />;

  return children;
}
