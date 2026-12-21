import { Link } from 'react-router-dom';

export default function PostCard({ post, detalj = false }) {
  return (
    <article className="card">
      <small>
        {post.autor.ime} · {post.klub.naziv} · {new Date(post.vrijeme).toLocaleString('hr-HR')}
      </small>
      <p>{post.tekst}</p>
      <small>Sviđa mi se: {post.brojOznaka}</small>
      {!detalj && <p><Link to={`/objave/${post.id}`}>Otvori objavu</Link></p>}
    </article>
  );
}