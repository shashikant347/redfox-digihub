import PageHead from '../components/PageHead.jsx';
import useSeo from '../hooks/useSeo.js';
import { assetUrl } from '../api/config.js';

const displayDate = (value) => {
  if (!value) return '';
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function BlogPage({ content }) {
  useSeo(content, 'blog');
  const posts = (content.blog || []).filter((post) => post.published !== false);
  const page = content.pages?.blog || {};
  return (
    <main>
      <PageHead crumb="Blog" title={page.title} lead={page.lead} />
      <section className="blog-grid" aria-label="Blog articles">
        {posts.map((post) => (
          <article className="blog-card" key={post.id}>
            {post.image && <img className="blog-cover" src={assetUrl(post.image)} alt="" loading="lazy" />}
            {post.category && <span className="tag">{post.category}</span>}
            <h2>{post.title}</h2>
            {post.summary && <p>{post.summary}</p>}
            {post.body && <div className="blog-body">{post.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
            {post.date && <small>{displayDate(post.date)}</small>}
          </article>
        ))}
        {!posts.length && <p className="note">{page.emptyMessage}</p>}
      </section>
    </main>
  );
}
