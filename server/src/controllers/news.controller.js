import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { newsRepository } from '../repositories/news.repository.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { estimateReadingTime, slugify } from '../utils/slug.js';

async function generateUniqueSlug(title) {
  const base = slugify(title) || 'article';
  let candidate = base;
  let counter = 2;
  while (await newsRepository.slugExists(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export const newsController = {
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await newsRepository.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError('Invalid email or password', 401);
    }
    const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });
    const { passwordHash: _removed, ...safeUser } = user;
    res.json({ success: true, data: { user: safeUser, token } });
  }),

  listCategories: asyncHandler(async (_req, res) => {
    const categories = await newsRepository.listCategories();
    res.json({ success: true, data: { categories } });
  }),

  createCategory: asyncHandler(async (req, res) => {
    const slug = slugify(req.body.name);
    if (!slug) throw new AppError('Invalid category name', 400);
    const category = await newsRepository.createCategory({ name: req.body.name, slug });
    res.status(201).json({ success: true, data: { category } });
  }),

  deleteCategory: asyncHandler(async (req, res) => {
    const deleted = await newsRepository.deleteCategory(req.params.id);
    if (!deleted) throw new AppError('Category not found', 404);
    res.json({ success: true, message: 'Category deleted' });
  }),

  listPublicArticles: asyncHandler(async (req, res) => {
    const [articles, categories] = await Promise.all([
      newsRepository.listArticles({
        includeDrafts: false,
        category: req.query.category,
        search: req.query.search,
      }),
      newsRepository.listCategories(),
    ]);
    res.json({ success: true, data: { articles, categories } });
  }),

  getPublicArticleBySlug: asyncHandler(async (req, res) => {
    const article = await newsRepository.findArticleBySlug(req.params.slug);
    if (!article || article.status !== 'published') {
      throw new AppError('Article not found', 404);
    }
    const updated = await newsRepository.incrementViews(article.id);
    const comments = await newsRepository.listComments(article.id);
    res.json({ success: true, data: { article: updated, comments } });
  }),

  addComment: asyncHandler(async (req, res) => {
    const article = await newsRepository.findArticleById(req.params.id);
    if (!article || article.status !== 'published') {
      throw new AppError('Published article not found', 404);
    }
    const comment = await newsRepository.createComment({
      articleId: article.id,
      authorName: req.body.authorName,
      body: req.body.body,
    });
    res.status(201).json({ success: true, data: { comment } });
  }),

  listAdminArticles: asyncHandler(async (_req, res) => {
    const articles = await newsRepository.listArticles({ includeDrafts: true });
    res.json({ success: true, data: { articles } });
  }),

  createArticle: asyncHandler(async (req, res) => {
    const category = await newsRepository.findCategoryById(req.body.categoryId);
    if (!category) throw new AppError('Category not found', 404);

    const slug = await generateUniqueSlug(req.body.title);
    const article = await newsRepository.createArticle({
      ...req.body,
      slug,
      categoryName: category.name,
      readingTimeMinutes: estimateReadingTime(req.body.content),
    });
    res.status(201).json({ success: true, data: { article } });
  }),

  updateArticle: asyncHandler(async (req, res) => {
    const updates = { ...req.body };
    if (updates.categoryId) {
      const category = await newsRepository.findCategoryById(updates.categoryId);
      if (!category) throw new AppError('Category not found', 404);
      updates.categoryName = category.name;
    }
    if (updates.content) {
      updates.readingTimeMinutes = estimateReadingTime(updates.content);
    }
    const article = await newsRepository.updateArticle(req.params.id, updates);
    if (!article) throw new AppError('Article not found', 404);
    res.json({ success: true, data: { article } });
  }),

  deleteArticle: asyncHandler(async (req, res) => {
    const deleted = await newsRepository.deleteArticle(req.params.id);
    if (!deleted) throw new AppError('Article not found', 404);
    res.json({ success: true, message: 'Article deleted' });
  }),

  listAdminComments: asyncHandler(async (_req, res) => {
    const comments = await newsRepository.listComments();
    res.json({ success: true, data: { comments } });
  }),

  deleteComment: asyncHandler(async (req, res) => {
    const deleted = await newsRepository.deleteComment(req.params.id);
    if (!deleted) throw new AppError('Comment not found', 404);
    res.json({ success: true, message: 'Comment deleted' });
  }),

  getStats: asyncHandler(async (_req, res) => {
    const [articles, categories, comments] = await Promise.all([
      newsRepository.listArticles({ includeDrafts: true }),
      newsRepository.listCategories(),
      newsRepository.listComments(),
    ]);
    res.json({
      success: true,
      data: {
        stats: {
          totalArticles: articles.length,
          publishedArticles: articles.filter((a) => a.status === 'published').length,
          draftArticles: articles.filter((a) => a.status === 'draft').length,
          totalViews: articles.reduce((sum, a) => sum + (a.views || 0), 0),
          totalCategories: categories.length,
          totalComments: comments.length,
        },
      },
    });
  }),
};
