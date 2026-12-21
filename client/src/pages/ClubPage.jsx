import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import ClubChips from '../components/ClubChips';
import PostCard from '../components/PostCard';

export default function ClubPage() {
  const { id } = useParams();
  const [objave, setObjave] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setObjave(null);
    setError('');
    api.get('/posts', { params: { klub: id } })
      .then((res) => setObjave(res.data))
      .catch((err) => setError(errorMessage(err, 'Objave se ne mogu učitati.')));
  }, [id]);

  return (
    <>
      <ClubChips />
      <h2>Objave kluba</h2>
      {error && <p className="error">{error}</p>}
      {!error && !objave && <p>Učitavanje…</p>}
      {objave?.length === 0 && <p>U ovom klubu još nema objava.</p>}
      {objave?.map((post) => <PostCard key={post.id} post={post} />)}
    </>
  );
}