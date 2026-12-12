import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { apiRequest, getToken, setToken } from '../api.js';

export default function EditorialAdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [comments, setComments] = useState([]);
  const [notice, setNotice] = useState('');

  const [newCat, setNewCat] = useState('');
  const [form, setForm] = useState({
    title: '',
    summary: '',
    content: '',
    categoryId: '',
    authorName: 'Chief Editor',
    tags: 'tech, breaking',
    coverColor: '#1e3a8a',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
  });

  async function loadAll() {
    if (!getToken()) {
      navigate('/admin/login');
      return;
    }
    try {
      const [statsRes, artRes, catRes, comRes] = await Promise.all([
        apiRequest('/api/admin/stats', { auth: true }),
        apiRequest('/api/admin/articles', { auth: true }),
        apiRequest('/api/categories'),
        apiRequest('/api/admin/comments', { auth: true }),
      ]);
      setStats(statsRes.stats);
      setArticles(artRes.articles);
      setCategories(catRes.categories);
      setComments(comRes.comments);
      if (!form.categoryId && catRes.categories[0]) {
        setForm((prev) => ({ ...prev, categoryId: catRes.categories[0].id }));
      }
    } catch {
      setToken(null);
      navigate('/admin/login');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  }

  async function handleCreateArticle(e) {
    e.preventDefault();
    await apiRequest('/api/admin/articles', {
      method: 'POST',
      body: {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      },
      auth: true,
    });
    setForm({
      ...form,
      title: '',
      summary: '',
      content: '',
    });
    flash('Article created successfully');
    loadAll();
  }

  async function handleToggleStatus(article) {
    const nextStatus = article.status === 'published' ? 'draft' : 'published';
    await apiRequest(`/api/admin/articles/${article.id}`, {
      method: 'PATCH',
      body: { status: nextStatus },
      auth: true,
    });
    flash(`Article marked as ${nextStatus}`);
    loadAll();
  }

  async function handleDeleteArticle(id) {
    await apiRequest(`/api/admin/articles/${id}`, { method: 'DELETE', auth: true });
    flash('Article deleted');
    loadAll();
  }

  async function handleCreateCategory(e) {
    e.preventDefault();
    await apiRequest('/api/admin/categories', { method: 'POST', body: { name: newCat }, auth: true });
    setNewCat('');
    flash('Category added');
    loadAll();
  }

  async function handleDeleteCategory(id) {
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE', auth: true });
    loadAll();
  }

  async function handleDeleteComment(id) {
    await apiRequest(`/api/admin/comments/${id}`, { method: 'DELETE', auth: true });
    loadAll();
  }

  if (!stats) return <div style={{ padding: 40 }}>Loading Newsroom Admin...</div>;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="serif-title" style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 18 }}>
          Newsroom CMS
        </div>
        <button className={`admin-nav-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          <LayoutDashboard size={17} /> Dashboard
        </button>
        <button className={`admin-nav-btn ${tab === 'articles' ? 'active' : ''}`} onClick={() => setTab('articles')}>
          <FileText size={17} /> Articles ({articles.length})
        </button>
        <button className={`admin-nav-btn ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>
          <FolderTree size={17} /> Categories ({categories.length})
        </button>
        <button className={`admin-nav-btn ${tab === 'comments' ? 'active' : ''}`} onClick={() => setTab('comments')}>
          <MessageSquare size={17} /> Comments ({comments.length})
        </button>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" className="btn btn-outline btn-sm">
            Open Public Site
          </Link>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => {
              setToken(null);
              navigate('/admin/login');
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main style={{ padding: 28 }}>
        {notice && <div className="alert alert-success">{notice}</div>}

        {tab === 'overview' && (
          <div>
            <h1 className="serif-title" style={{ marginBottom: 20 }}>Editorial Overview</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
              <div className="panel">
                <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.publishedArticles}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Published Stories ({stats.draftArticles} drafts)</div>
              </div>
              <div className="panel">
                <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.totalViews}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Total Article Views</div>
              </div>
              <div className="panel">
                <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.totalComments}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Reader Comments</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'articles' && (
          <div>
            <h1 className="serif-title" style={{ marginBottom: 20 }}>Publish & Manage Articles</h1>
            <form className="panel" style={{ marginBottom: 24 }} onSubmit={handleCreateArticle}>
              <h3 style={{ marginBottom: 14 }}>Write New Article</h3>
              <div className="form-group">
                <label>Headline</label>
                <input className="input" required minLength={5} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Summary</label>
                <input className="input" required minLength={10} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Article Content</label>
                <textarea className="textarea" rows={5} required minLength={20} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div className="form-group">
                  <label>Category</label>
                  <select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Author</label>
                  <input className="input" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Banner Color</label>
                  <input className="input" type="color" style={{ height: 40, padding: 4 }} value={form.coverColor} onChange={(e) => setForm({ ...form, coverColor: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 18, marginBottom: 14 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  Featured Lead
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={form.isBreaking} onChange={(e) => setForm({ ...form, isBreaking: e.target.checked })} />
                  Breaking News Ticker
                </label>
              </div>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Publish / Save Article
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {articles.map((a) => (
                <div key={a.id} className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <strong>{a.title}</strong>
                      <span className={`badge badge-${a.status}`}>{a.status}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                      {a.categoryName} · {a.authorName} · {a.views} views
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleToggleStatus(a)}>
                      {a.status === 'published' ? 'Move to Draft' : 'Publish'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteArticle(a.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div style={{ maxWidth: 560 }}>
            <h1 className="serif-title" style={{ marginBottom: 18 }}>Manage Categories</h1>
            <form className="panel" style={{ marginBottom: 18, display: 'flex', gap: 10 }} onSubmit={handleCreateCategory}>
              <input className="input" required placeholder="New category name..." value={newCat} onChange={(e) => setNewCat(e.target.value)} />
              <button type="submit" className="btn btn-primary">Add</button>
            </form>
            {categories.map((c) => (
              <div key={c.id} className="panel" style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{c.name}</strong> <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>/{c.slug}</span>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCategory(c.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'comments' && (
          <div>
            <h1 className="serif-title" style={{ marginBottom: 18 }}>Comment Moderation</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {comments.map((c) => (
                <div key={c.id} className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <strong>{c.authorName}</strong>
                    <p style={{ color: '#374151', fontSize: '0.92rem' }}>{c.body}</p>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(c.id)}>
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
