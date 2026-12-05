import { pgTable, uuid, text, timestamp, varchar, integer, real, serial, boolean, index } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull().default(''),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  preferredLanguage: varchar('preferred_language', { length: 50 }).notNull().default('Tamil'), // 'Tamil' or 'Sinhala'
  gender: varchar('gender', { length: 50 }).notNull().default('male'), // Profile avatar gender: 'male' or 'female'
  isResearcher: boolean('is_researcher').default(false).notNull(),
  resetToken: text('reset_token'),
  resetTokenExpiry: timestamp('reset_token_expiry'),
  emailVerified: boolean('email_verified').default(false).notNull(),
  emailBounced: boolean('email_bounced').default(false).notNull(),
  verificationToken: text('verification_token'),
  verificationTokenExpiry: timestamp('verification_token_expiry'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const books = pgTable('books', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  author: varchar('author', { length: 255 }),
  coverImage: varchar('cover_image', { length: 1000 }),
  totalPages: integer('total_pages'),
  pdfPageCount: integer('pdf_page_count'),
  pdfPageOffset: integer('pdf_page_offset').default(0),
  notes: text('notes').default(''),
  fileUrl: varchar('file_url', { length: 1024 }),
  currentPage: integer('current_page').default(1),
  isCompleted: boolean('is_completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  rating: real('rating'),
  sortOrder: integer('sort_order'),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  lastOpenedAt: timestamp('last_opened_at'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('books_user_id_idx').on(table.userId),
  }
});

export const translations = pgTable('translations', {
  id: uuid('id').defaultRandom().primaryKey(),
  bookId: uuid('book_id').references(() => books.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  originalText: text('original_text').notNull(),
  translatedText: text('translated_text').notNull(),
  pageNumber: integer('page_number'),
  language: varchar('language', { length: 50 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('translations_user_id_idx').on(table.userId),
    bookIdIdx: index('translations_book_id_idx').on(table.bookId),
  }
});

// Read-only reference catalog seeded with curated accurate data from Google Books
export const bookCatalog = pgTable('book_catalog', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 512 }).notNull(),
  author: varchar('author', { length: 512 }),
  coverImage: varchar('cover_image', { length: 1024 }),
  totalPages: integer('total_pages'),
  isbn: varchar('isbn', { length: 64 }),
  genre: varchar('genre', { length: 128 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const papers = pgTable('papers', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 512 }).notNull(),
  authors: varchar('authors', { length: 512 }),
  year: integer('year'),
  totalPages: integer('total_pages'),
  pdfPageCount: integer('pdf_page_count'),
  pdfPageOffset: integer('pdf_page_offset').default(0),
  fileUrl: varchar('file_url', { length: 1024 }),
  notes: text('notes').default(''),
  currentPage: integer('current_page').default(1),
  isCompleted: boolean('is_completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  sortOrder: integer('sort_order'),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  lastOpenedAt: timestamp('last_opened_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('papers_user_id_idx').on(table.userId),
  }
});

export const paperTranslations = pgTable('paper_translations', {
  id: uuid('id').defaultRandom().primaryKey(),
  paperId: uuid('paper_id').references(() => papers.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  originalText: text('original_text').notNull(),
  translatedText: text('translated_text').notNull(),
  pageNumber: integer('page_number'),
  language: varchar('language', { length: 50 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('paper_translations_user_id_idx').on(table.userId),
    paperIdIdx: index('paper_translations_paper_id_idx').on(table.paperId),
  }
});

// AI-generated concise insight/highlight for user's books (books only)
export const bookInsights = pgTable('book_insights', {
  id: uuid('id').defaultRandom().primaryKey(),
  bookId: uuid('book_id').references(() => books.id, { onDelete: 'cascade' }).notNull().unique(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('book_insights_user_id_idx').on(table.userId),
    bookIdIdx: index('book_insights_book_id_idx').on(table.bookId),
  }
});

// Quotes/takeaways generated from user's added books for the dashboard archive quote card
export const bookQuotes = pgTable('book_quotes', {
  id: uuid('id').defaultRandom().primaryKey(),
  bookId: uuid('book_id').references(() => books.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  quoteText: text('quote_text').notNull(),
  author: varchar('author', { length: 255 }).notNull(),
  archiveId: varchar('archive_id', { length: 64 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('book_quotes_user_id_idx').on(table.userId),
    bookIdIdx: index('book_quotes_book_id_idx').on(table.bookId),
  }
});

