import { Link } from 'react-router-dom';
import LikeButton from './LikeButton';

export default function PostCard({ post, detalj = false }) {
  return (
    <article className="card">
      <small>
        {post.autor.ime} · {post.klub.naziv} · {new Date(post.vrijeme).toLocaleString('hr-HR')}
      </small>
      <p>{post.tekst}</p>
      <LikeButton key={post.id} post={post} />
      {!detalj && <p><Link to={`/objave/${post.id}`}>Otvori objavu</Link></p>}
    </article>
  );
}
