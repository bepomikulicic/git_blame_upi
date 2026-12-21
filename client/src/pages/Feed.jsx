import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import PostCard from '../components/PostCard';
import NewPostForm from '../components/NewPostForm';
import ClubChips from '../components/ClubChips';


export default function Feed() {
  const [objave, setObjave] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/posts')
      .then((res) => setObjave(res.data))
      .catch((err) => setError(errorMessage(err, 'Objave se ne mogu učitati.')))
      .finally(() => setLoading(false));
  }, []);

  function handleCreated(post) {
    setObjave((stare) => [post, ...stare]);
  }

  if (loading) return <p>Učitavanje…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      <ClubChips />
      <h2>Objave</h2>
      <NewPostForm onCreated={handleCreated} />
      {objave.length === 0 && <p>Još nema objava.</p>}
      {objave.map((post) => <PostCard key={post.id} post={post} />)}
    </>
  );
}