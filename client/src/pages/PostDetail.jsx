import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import PostCard from '../components/PostCard';
import CommentForm from '../components/CommentForm';

export default function PostDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, 'Objava se ne može učitati.')));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Učitavanje…</p>;

  const { post, komentari } = data;

  return (
    <>
      <p><Link to="/">← Natrag na objave</Link></p>
      <PostCard post={post} detalj />
      <div className="card">
        <h3>Komentari</h3>
        {komentari.length === 0 && <p>Još nema komentara.</p>}
        <ul className="list">
          {komentari.map((k) => (
            <li key={k.id}>
              <span><strong>{k.autor.ime}:</strong> {k.tekst}</span>
              <small>{new Date(k.vrijeme).toLocaleString('hr-HR')}</small>
            </li>
          ))}
        </ul>
        <CommentForm
          key={post.id}
          postId={post.id}
          onCreated={(comment) => setData((prev) => ({
            ...prev, komentari: [...prev.komentari, comment],
          }))}
        />
      </div>
    </>
  );
}
