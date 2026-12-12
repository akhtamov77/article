import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { resetJsonStore } from '../src/config/db.js';

const app = createApp();

describe('06-news-magazine-fullstack API tests', () => {
  beforeEach(() => {
    resetJsonStore();
  });

  it('publishes news articles via editor admin, increments views, and accepts comments', async () => {
    const pubList = await request(app).get('/api/articles');
    assert.equal(pubList.status, 200);
    assert.ok(pubList.body.data.articles.length >= 3);
    const categoryId = pubList.body.data.categories[0].id;

    // Login as editor
    const login = await request(app).post('/api/auth/login').send({
      email: 'editor@newsroom.dev',
      password: 'Admin123!',
    });
    assert.equal(login.status, 200);
    const token = login.body.data.token;

    // Create draft article -> hidden from public
    const draft = await request(app)
      .post('/api/admin/articles')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Quantum Encryption Trials Begin in European Banks',
        summary: 'Major clearing houses test post-quantum key exchange protocols.',
        content: 'Financial institutions across Europe have started live sandbox trials of post-quantum cryptographic protocols.',
        categoryId,
        authorName: 'Maya Lin',
        status: 'draft',
      });
    assert.equal(draft.status, 201);
    const slug = draft.body.data.article.slug;

    const hidden = await request(app).get(`/api/articles/${slug}`);
    assert.equal(hidden.status, 404);

    // Publish article -> visible & increments views
    await request(app)
      .patch(`/api/admin/articles/${draft.body.data.article.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'published' });

    const read1 = await request(app).get(`/api/articles/${slug}`);
    assert.equal(read1.status, 200);
    assert.equal(read1.body.data.article.views, 1);

    // Reader posts comment
    const commentRes = await request(app)
      .post(`/api/articles/${draft.body.data.article.id}/comments`)
      .send({ authorName: 'Alex', body: 'Important milestone for banking security!' });
    assert.equal(commentRes.status, 201);
  });
});
