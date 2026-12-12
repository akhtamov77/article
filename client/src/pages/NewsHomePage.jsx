import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Newspaper, Search, Shield } from 'lucide-react';
import { apiRequest } from '../api.js';

export default function NewsHomePage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadNews(cat = selectedCategory, q = search) {
    setLoading(true);
    const params = new URLSearchParams();
    if (cat && cat !== 'all') params.set('category', cat);
    if (q.trim()) params.set('search', q.trim());

    try {
      const data = await apiRequest(`/api/articles?${params.toString()}`);
      setArticles(data.articles);
      setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNews('all', '');
  }, []);

  const breaking = articles.filter((a) => a.isBreaking);
  const featured = articles.find((a) => a.isFeatured) || articles[0];
  const rest = featured ? articles.filter((a) => a.id !== featured.id) : articles;

  return (
    <div>
      {breaking.length > 0 && (
        <div className="ticker-bar">
          <div className="container ticker-inner">
            <span className="breaking-tag">Breaking</span>
            {breaking.map((b) => (
              <Link key={b.id} to={`/articles/${b.slug}`} style={{ marginRight: 24 }}>
                {b.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <header className="masthead">
        <div className="container">
          <div className="masthead-top">
            <Link to="/" className="logo-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Newspaper size={28} color="#dc2626" />
              <span>The Daily Pulse</span>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadNews(selectedCategory, search);
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  className="input"
                  style={{ width: 230 }}
                  placeholder="Search articles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-dark btn-sm">
                  <Search size={15} />
                </button>
              </form>
              <Link to="/admin" className="btn btn-outline btn-sm">
                <Shield size={15} /> Editorial Admin
              </Link>
            </div>
          </div>

          <div className="category-bar">
            <div className="cat-pills">
              <button
                className={`cat-pill ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategory('all');
                  loadNews('all', search);
                }}
              >
                All Stories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    loadNews(cat.id, search);
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {articles.length} published stories
            </span>
          </div>
        </div>
      </header>

      <main className="container">
        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--muted)' }}>
            Loading latest news...
          </div>
        ) : articles.length === 0 ? (
          <div className="panel" style={{ marginTop: 32, textAlign: 'center' }}>
            No published articles matched your filter.
          </div>
        ) : (
          <>
            {featured && (
              <Link to={`/articles/${featured.slug}`} className="featured-card">
                <div
                  className="featured-visual"
                  style={{
                    background: `linear-gradient(135deg, ${featured.coverColor || '#1e3a8a'}, #0f172a)`,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <span className="breaking-tag">{featured.categoryName}</span>
                    {featured.isFeatured && (
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                        Featured Story
                      </span>
                    )}
                  </div>
                  <h2 className="serif-title" style={{ fontSize: 'clamp(1.4rem, 2.6vw, 2rem)' }}>
                    {featured.title}
                  </h2>
                </div>
                <div style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                  <p style={{ color: '#374151', fontSize: '1rem' }}>{featured.summary}</p>
                  <div>
                    <div className="meta-row" style={{ marginBottom: 12 }}>
                      <span>By <strong>{featured.authorName}</strong></span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={14} /> {featured.readingTimeMinutes} min read
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Eye size={14} /> {featured.views} views
                      </span>
                    </div>
                    <span className="btn btn-primary btn-sm">Read Full Story</span>
                  </div>
                </div>
              </Link>
            )}

            <div className="articles-grid">
              {rest.map((article) => (
                <Link key={article.id} to={`/articles/${article.slug}`} className="article-card">
                  <div
                    className="article-banner"
                    style={{
                      background: `linear-gradient(135deg, ${article.coverColor || '#312e81'}, #111827)`,
                    }}
                  >
                    <span className="breaking-tag">{article.categoryName}</span>
                    {article.isBreaking && <span className="badge">Breaking</span>}
                  </div>
                  <div className="article-body">
                    <h3 className="serif-title" style={{ fontSize: '1.16rem' }}>
                      {article.title}
                    </h3>
                    <p style={{ color: 'var(--muted)', fontSize: '0.9rem', flex: 1 }}>
                      {article.summary}
                    </p>
                    <div className="meta-row">
                      <span>{article.authorName}</span>
                      <span>{article.readingTimeMinutes} min</span>
                      <span>{article.views} views</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
