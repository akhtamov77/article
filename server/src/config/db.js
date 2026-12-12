import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './env.js';

function createInitialData() {
  const now = new Date().toISOString();
  const adminPasswordHash = bcrypt.hashSync('Admin123!', 10);

  const catTech = { id: generateId(), name: 'Technology', slug: 'technology' };
  const catBusiness = { id: generateId(), name: 'Business', slug: 'business' };
  const catScience = { id: generateId(), name: 'Science', slug: 'science' };
  const catWorld = { id: generateId(), name: 'World', slug: 'world' };

  const art1Id = generateId();
  const art2Id = generateId();
  const art3Id = generateId();
  const art4Id = generateId();

  return {
    users: [
      {
        id: generateId(),
        name: 'Chief Editor',
        email: 'editor@newsroom.dev',
        passwordHash: adminPasswordHash,
        role: 'admin',
        createdAt: now,
      },
    ],
    categories: [catTech, catBusiness, catScience, catWorld],
    articles: [
      {
        id: art1Id,
        title: 'Node.js 24 Brings Faster Startup and Native Type Stripping to Production',
        slug: 'nodejs-24-brings-faster-startup-and-native-type-stripping',
        summary:
          'Backend engineering teams are reporting lower memory footprints and simpler build pipelines with the latest LTS runtime improvements.',
        content:
          'Modern server-side JavaScript continues to evolve rapidly. Engineering teams migrating high-throughput REST APIs to Node.js 24 report noticeable reductions in cold-start latency and simplified tooling.\n\nWith built-in test runners, native fetch, and streamlined ESM support, smaller services no longer require dozens of external dependencies just to ship reliable APIs.\n\nArchitects recommend pairing the runtime with strict schema validation using Zod and clean repository boundaries so applications can scale cleanly from prototypes to distributed clusters.',
        categoryId: catTech.id,
        categoryName: catTech.name,
        authorName: 'Maya Lin',
        tags: ['nodejs', 'backend', 'performance'],
        coverColor: '#1e3a8a',
        status: 'published',
        isFeatured: true,
        isBreaking: true,
        views: 428,
        readingTimeMinutes: 3,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: art2Id,
        title: 'Central Asian Tech Startups Cross Record Seed Funding Milestone in Q4',
        slug: 'central-asian-tech-startups-cross-record-seed-funding',
        summary:
          'Fintech, logistics automation, and SaaS platforms lead regional venture activity as international investors expand local offices.',
        content:
          'Venture capital inflows across Central Asia reached a new quarterly high as logistics software, B2B payments, and AI-enabled SaaS startups attracted regional and global funds.\n\nFounders credit growing engineering talent pools and cross-border digital infrastructure for accelerating product launches from Tashkent and Almaty to international markets.',
        categoryId: catBusiness.id,
        categoryName: catBusiness.name,
        authorName: 'David K.',
        tags: ['startups', 'venture', 'fintech'],
        coverColor: '#7c2d12',
        status: 'published',
        isFeatured: false,
        isBreaking: false,
        views: 215,
        readingTimeMinutes: 2,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: art3Id,
        title: 'Next-Gen Grid Batteries Cut Industrial Renewable Storage Costs by 28%',
        slug: 'next-gen-grid-batteries-cut-industrial-storage-costs',
        summary:
          'New sodium-ion chemistries are moving from pilot labs into utility-scale solar and wind installations.',
        content:
          'Energy researchers confirmed this week that commercial sodium-ion battery deployments have achieved significant cost reductions over legacy lithium installations.\n\nBecause sodium is abundant and safer under high thermal loads, utility operators expect rapid adoption for stationary microgrids and data centers.',
        categoryId: catScience.id,
        categoryName: catScience.name,
        authorName: 'Dr. Elena Rostova',
        tags: ['energy', 'climate', 'hardware'],
        coverColor: '#064e3b',
        status: 'published',
        isFeatured: false,
        isBreaking: false,
        views: 184,
        readingTimeMinutes: 2,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: art4Id,
        title: 'Global Supply Chains Shift Toward Real-Time Digital Freight Corridors',
        slug: 'global-supply-chains-shift-toward-digital-freight-corridors',
        summary:
          'Customs pre-clearance APIs and live telemetry trackers help carriers reduce port delays across Eurasia.',
        content:
          'Major logistics operators are replacing paper manifests with unified digital tracking portals and automated customs webhooks.\n\nShippers gain end-to-end visibility from factory pickup to final-mile delivery while reducing unexpected warehouse dwell times.',
        categoryId: catWorld.id,
        categoryName: catWorld.name,
        authorName: 'Omar Hassan',
        tags: ['logistics', 'trade', 'global'],
        coverColor: '#312e81',
        status: 'published',
        isFeatured: false,
        isBreaking: true,
        views: 312,
        readingTimeMinutes: 2,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    comments: [
      {
        id: generateId(),
        articleId: art1Id,
        authorName: 'Sardorbek',
        body: 'Great breakdown! Built-in node --test has already replaced half our test tooling.',
        createdAt: now,
      },
    ],
  };
}

let store = null;

export function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

export function isMongoMode() {
  return env.dbMode === 'mongo';
}

export function getJsonStore() {
  if (!store) loadJsonStore();
  return store;
}

export function loadJsonStore() {
  if (env.nodeEnv === 'test') {
    store = createInitialData();
    return store;
  }
  const dir = path.dirname(env.dbFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(env.dbFile)) {
    store = JSON.parse(fs.readFileSync(env.dbFile, 'utf8'));
  } else {
    store = createInitialData();
    fs.writeFileSync(env.dbFile, JSON.stringify(store, null, 2), 'utf8');
  }
  return store;
}

export function persistJsonStore() {
  if (env.nodeEnv === 'test' || isMongoMode() || !store) return;
  const dir = path.dirname(env.dbFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(env.dbFile, JSON.stringify(store, null, 2), 'utf8');
}

export function resetJsonStore() {
  store = createInitialData();
}

export async function connectDB() {
  if (!isMongoMode()) {
    loadJsonStore();
    console.log(`[DB] Running in persistent JSON store mode (${env.dbFile})`);
    return;
  }
  await mongoose.connect(env.mongoUri);
  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  if (isMongoMode() && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
