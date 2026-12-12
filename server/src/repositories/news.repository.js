import { generateId, getJsonStore, isMongoMode, persistJsonStore } from '../config/db.js';
import {
  ArticleModel,
  CategoryModel,
  CommentModel,
  UserModel,
} from '../models/news.models.js';

function normalize(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: String(_id || rest.id), ...rest };
}

export const newsRepository = {
  async findUserByEmail(email) {
    const normalized = email.toLowerCase().trim();
    if (isMongoMode()) return normalize(await UserModel.findOne({ email: normalized }));
    return getJsonStore().users.find((u) => u.email === normalized) || null;
  },

  async findUserById(id) {
    if (isMongoMode()) return normalize(await UserModel.findById(id));
    return getJsonStore().users.find((u) => u.id === String(id)) || null;
  },

  async listCategories() {
    if (isMongoMode()) return (await CategoryModel.find().sort('name')).map(normalize);
    return [...getJsonStore().categories].sort((a, b) => a.name.localeCompare(b.name));
  },

  async findCategoryById(id) {
    if (isMongoMode()) return normalize(await CategoryModel.findById(id));
    return getJsonStore().categories.find((c) => c.id === String(id)) || null;
  },

  async createCategory({ name, slug }) {
    if (isMongoMode()) return normalize(await CategoryModel.create({ name, slug }));
    const store = getJsonStore();
    if (store.categories.some((c) => c.slug === slug)) {
      const err = new Error('Duplicate category');
      err.code = 11000;
      throw err;
    }
    const cat = { id: generateId(), name, slug };
    store.categories.push(cat);
    persistJsonStore();
    return cat;
  },

  async deleteCategory(id) {
    if (isMongoMode()) return normalize(await CategoryModel.findByIdAndDelete(id));
    const store = getJsonStore();
    const idx = store.categories.findIndex((c) => c.id === String(id));
    if (idx < 0) return null;
    const [removed] = store.categories.splice(idx, 1);
    persistJsonStore();
    return removed;
  },

  async listArticles({ includeDrafts = false, category, search } = {}) {
    if (isMongoMode()) {
      const filter = {};
      if (!includeDrafts) filter.status = 'published';
      if (category && category !== 'all') filter.categoryId = category;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { summary: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
        ];
      }
      return (await ArticleModel.find(filter).sort('-isFeatured -createdAt')).map(normalize);
    }

    let items = [...getJsonStore().articles];
    if (!includeDrafts) items = items.filter((a) => a.status === 'published');
    if (category && category !== 'all') {
      items = items.filter((a) => a.categoryId === category || a.categoryName.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  },

  async findArticleBySlug(slug) {
    if (isMongoMode()) return normalize(await ArticleModel.findOne({ slug }));
    return getJsonStore().articles.find((a) => a.slug === slug) || null;
  },

  async findArticleById(id) {
    if (isMongoMode()) return normalize(await ArticleModel.findById(id));
    return getJsonStore().articles.find((a) => a.id === String(id)) || null;
  },

  async slugExists(slug) {
    return Boolean(await this.findArticleBySlug(slug));
  },

  async createArticle(data) {
    if (isMongoMode()) return normalize(await ArticleModel.create(data));
    const store = getJsonStore();
    const now = new Date().toISOString();
    const article = {
      id: generateId(),
      ...data,
      views: 0,
      publishedAt: data.status === 'published' ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    store.articles.unshift(article);
    persistJsonStore();
    return article;
  },

  async updateArticle(id, data) {
    if (isMongoMode()) {
      return normalize(await ArticleModel.findByIdAndUpdate(id, data, { new: true }));
    }
    const store = getJsonStore();
    const idx = store.articles.findIndex((a) => a.id === String(id));
    if (idx < 0) return null;
    const prev = store.articles[idx];
    const now = new Date().toISOString();
    store.articles[idx] = {
      ...prev,
      ...data,
      publishedAt: data.status === 'published' && !prev.publishedAt ? now : prev.publishedAt,
      updatedAt: now,
    };
    persistJsonStore();
    return store.articles[idx];
  },

  async incrementViews(id) {
    if (isMongoMode()) {
      return normalize(await ArticleModel.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true }));
    }
    const store = getJsonStore();
    const idx = store.articles.findIndex((a) => a.id === String(id));
    if (idx < 0) return null;
    store.articles[idx].views += 1;
    persistJsonStore();
    return store.articles[idx];
  },

  async deleteArticle(id) {
    if (isMongoMode()) return normalize(await ArticleModel.findByIdAndDelete(id));
    const store = getJsonStore();
    const idx = store.articles.findIndex((a) => a.id === String(id));
    if (idx < 0) return null;
    const [removed] = store.articles.splice(idx, 1);
    store.comments = store.comments.filter((c) => c.articleId !== String(id));
    persistJsonStore();
    return removed;
  },

  async listComments(articleId = null) {
    if (isMongoMode()) {
      const filter = articleId ? { articleId } : {};
      return (await CommentModel.find(filter).sort('-createdAt')).map(normalize);
    }
    let items = [...getJsonStore().comments];
    if (articleId) items = items.filter((c) => c.articleId === String(articleId));
    return items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async createComment(data) {
    if (isMongoMode()) return normalize(await CommentModel.create(data));
    const store = getJsonStore();
    const comment = {
      id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    store.comments.unshift(comment);
    persistJsonStore();
    return comment;
  },

  async deleteComment(id) {
    if (isMongoMode()) return normalize(await CommentModel.findByIdAndDelete(id));
    const store = getJsonStore();
    const idx = store.comments.findIndex((c) => c.id === String(id));
    if (idx < 0) return null;
    const [removed] = store.comments.splice(idx, 1);
    persistJsonStore();
    return removed;
  },
};
