import { Router } from 'express';
import { z } from 'zod';
import { newsController } from '../controllers/news.controller.js';
import { authorize, protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
const idSchema = z.object({ params: z.object({ id: z.string().min(4) }) });

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
});

const categorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(50),
  }),
});

const articleSchema = z.object({
  body: z.object({
    title: z.string().trim().min(5).max(180),
    summary: z.string().trim().min(10).max(400),
    content: z.string().trim().min(20),
    categoryId: z.string().min(4),
    authorName: z.string().trim().min(2).max(80).default('Editorial Staff'),
    tags: z.array(z.string().trim().min(1)).max(10).optional().default([]),
    coverColor: z.string().trim().optional().default('#1e3a8a'),
    status: z.enum(['draft', 'published']).default('draft'),
    isFeatured: z.boolean().optional().default(false),
    isBreaking: z.boolean().optional().default(false),
  }),
});

const updateArticleSchema = z.object({
  params: z.object({ id: z.string().min(4) }),
  body: articleSchema.shape.body.partial(),
});

const commentSchema = z.object({
  params: z.object({ id: z.string().min(4) }),
  body: z.object({
    authorName: z.string().trim().min(2).max(60),
    body: z.string().trim().min(2).max(1000),
  }),
});

// Public
router.post('/auth/login', validate(loginSchema), newsController.login);
router.get('/categories', newsController.listCategories);
router.get('/articles', newsController.listPublicArticles);
router.get('/articles/:slug', newsController.getPublicArticleBySlug);
router.post('/articles/:id/comments', validate(commentSchema), newsController.addComment);

// Editorial Admin
router.get('/admin/stats', protect, authorize('admin'), newsController.getStats);
router.get('/admin/articles', protect, authorize('admin'), newsController.listAdminArticles);
router.post('/admin/articles', protect, authorize('admin'), validate(articleSchema), newsController.createArticle);
router.patch('/admin/articles/:id', protect, authorize('admin'), validate(updateArticleSchema), newsController.updateArticle);
router.delete('/admin/articles/:id', protect, authorize('admin'), validate(idSchema), newsController.deleteArticle);

router.post('/admin/categories', protect, authorize('admin'), validate(categorySchema), newsController.createCategory);
router.delete('/admin/categories/:id', protect, authorize('admin'), validate(idSchema), newsController.deleteCategory);

router.get('/admin/comments', protect, authorize('admin'), newsController.listAdminComments);
router.delete('/admin/comments/:id', protect, authorize('admin'), validate(idSchema), newsController.deleteComment);

export default router;
