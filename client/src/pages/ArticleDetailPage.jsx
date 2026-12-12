import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Eye, MessageSquare, Send } from 'lucide-react';
import { apiRequest } from '../api.js';

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [body, setBody] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest(`/api/articles/${slug}`)
      .then((data) => {
        setArticle(data.article);
        setComments(data.comments);
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  async function handleComment(e) {
    e.preventDefault();
    setNotice('');
    try {
      const data = await apiRequest(`/api/articles/${article.id}/comments`, {
        method: 'POST',
        body: { authorName, body },
      });
      setComments([data.comment, ...comments]);
      setAuthorName('');
      setBody('');
      setNotice('Comment posted!');
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
          <ArrowLeft size={15} /> Back to Newsroom
        </Link>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container" style={{ padding: '48px 20px', color: 'var(--muted)' }}>
        Loading article...
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 64 }}>
      <div
        style={{
          background: `linear-gradient(135deg, ${article.coverColor || '#1e3a8a'}, #0f172a)`,
          color: 'white',
          padding: '48px 0',
          marginBottom: 32,
        }}
      >
        <div className="container" style={{ maxWidth: 840 }}>
          <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 18, background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.25)' }}>
            <ArrowLeft size={15} /> Back to Home
          </Link>
          <div style={{ marginBottom: 12 }}>
            <span className="breaking-tag">{article.categoryName}</span>
          </div>
          <h1 className="serif-title" style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.7rem)', marginBottom: 14 }}>
            {article.title}
          </h1>
          <div style={{ display: 'flex', gap: 18, fontSize: '0.9rem', opacity: 0.9, flexWrap: 'wrap' }}>
            <span>By <strong>{article.authorName}</strong></span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={15} /> {article.readingTimeMinutes} min read
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Eye size={15} /> {article.views} views
            </span>
          </div>
        </div>
      </div>

      <article className="container" style={{ maxWidth: 840 }}>
        <p style={{ fontSize: '1.15rem', fontWeight: 500, color: '#374151', marginBottom: 24 }}>
          {article.summary}
        </p>

        <div className="panel" style={{ marginBottom: 32 }}>
          {article.content.split('\n\n').map((para, i) => (
            <p key={i} style={{ marginBottom: 16, fontSize: '1.03rem', color: '#1f2937' }}>
              {para}
            </p>
          ))}
          {article.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 18, flexWrap: 'wrap' }}>
              {article.tags.map((t) => (
                <span key={t} className="badge">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        <section className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <MessageSquare size={18} color="#dc2626" /> Reader Comments ({comments.length})
          </h3>

          {notice && <div className="alert alert-success">{notice}</div>}

          <form onSubmit={handleComment} style={{ marginBottom: 24 }}>
            <div className="form-group">
              <label>Your Name</label>
              <input
                className="input"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                className="textarea"
                rows={3}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share your thoughts on this story..."
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Send size={14} /> Post Comment
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {comments.map((c) => (
              <div key={c.id} style={{ padding: 14, background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{c.authorName}</div>
                <p style={{ fontSize: '0.92rem', color: '#374151' }}>{c.body}</p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
