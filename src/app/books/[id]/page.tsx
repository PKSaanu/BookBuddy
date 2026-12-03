import { getSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { after } from 'next/server';
import LayoutWrapper from '@/components/layout-wrapper';
import BookContent from './book-content';
import { calculateReadingProgress } from '@/lib/progress';
import { generateAndSaveBookInsights } from '@/lib/gemini-book-insights';
import {
  getBookById,
  getUserLanguagePreference,
  touchBookLastOpened,
  getBookTranslations,
} from '@/db/queries';

export default async function BookPage({ params }: { params: { id: string } }) {
  const session = await getSession();

  if (!session?.id) {
    redirect('/login');
  }

  const { id: bookId } = await params;

  const [book, preferredLanguage, vocab] = await Promise.all([
    getBookById(bookId, session.id as string),
    getUserLanguagePreference(session.id as string),
    getBookTranslations(bookId, session.id as string),
    touchBookLastOpened(bookId),
  ]);

  if (!book) {
    notFound();
  }

  // Self-healing fallback: if AI failed earlier when adding this book, quietly retry in background
  if (!book.aiDescription) {
    const userId = session.id as string;
    after(async () => {
      try {
        await generateAndSaveBookInsights(book.id, userId, book.title, book.author);
      } catch {
        // Non-critical: page works cleanly without AI description
      }
    });
  }

  const maxPage = vocab.reduce((max, t) => Math.max(max, t.pageNumber || 0), 0);
  const { progressPercent } = calculateReadingProgress({
    isCompleted: book.isCompleted,
    totalPages: book.totalPages,
    pdfPageCount: book.pdfPageCount,
    pdfPageOffset: book.pdfPageOffset,
    maxTranslatedPage: maxPage,
    currentPage: book.currentPage,
  });

  return (
    <LayoutWrapper disableScroll={true}>
      <BookContent
        book={book}
        session={session}
        vocab={vocab}
        progressPercent={progressPercent}
        preferredLanguage={preferredLanguage}
      />
    </LayoutWrapper>
  );
}
