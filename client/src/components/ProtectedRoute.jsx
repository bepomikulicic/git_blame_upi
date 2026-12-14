import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Neprijavljeni student se preusmjerava na prijavu.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p>Učitavanje…</p>;
  if (!user) return <Navigate to="/prijava" state={{ from: location }} replace />;

  return children;
}
