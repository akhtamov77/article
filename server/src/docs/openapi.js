export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'News & Editorial Magazine API',
    version: '1.0.0',
    description: 'REST API for the News Magazine Website and Editorial Admin Panel.',
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/health': { get: { summary: 'Health check', responses: { 200: { description: 'OK' } } } },
    '/api/articles': { get: { summary: 'List published articles with search & category filter', responses: { 200: { description: 'Articles' } } } },
    '/api/articles/{slug}': { get: { summary: 'Read article by slug (increments views)', responses: { 200: { description: 'Article + comments' } } } },
    '/api/articles/{id}/comments': { post: { summary: 'Post reader comment', responses: { 201: { description: 'Comment added' } } } },
    '/api/admin/articles': {
      get: { summary: 'List all articles including drafts', security: [{ bearerAuth: [] }], responses: { 200: { description: 'All articles' } } },
      post: { summary: 'Publish or save draft article', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
  },
};
