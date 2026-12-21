import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import PostDetail from './pages/PostDetail';
import AdminClubs from './pages/AdminClubs';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/prijava" element={<Login />} />
          <Route path="/objave/:id" element={<ProtectedRoute><PostDetail /></ProtectedRoute>} />
          <Route path="/registracija" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
          <Route path="/admin/klubovi" element={<ProtectedRoute adminOnly><AdminClubs /></ProtectedRoute>} />

        </Routes>
      </main>
    </>
  );
}
