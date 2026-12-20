export default function PostCard({ post }){
    return (
    <article className="card">
      <small>
        {post.autor.ime} · {post.klub.naziv} · {new Date(post.vrijeme).toLocaleString('hr-HR')}
      </small>
      <p>{post.tekst}</p>
      <small>Sviđa mi se: {post.brojOznaka}</small>
    </article>
  );
}