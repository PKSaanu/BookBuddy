'use server';

import { del } from '@vercel/blob';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { db } from '@/db/db';
import { books, papers } from '@/db/schema';
import { and, eq } from 'drizzle-orm';
import { generateAndSaveBookInsights } from '@/lib/gemini-book-insights';
import {
  checkBookDuplicate,
  insertBook,
  getBookById,
  deleteBook as deleteBookQuery,
  updateBookNotes as updateBookNotesQuery,
  updateBook as updateBookQuery,
  getBookNotes as getBookNotesQuery,
  updateBookCurrentPage,
  toggleBookCompletion as toggleBookCompletionQuery,
  updateBookRating as updateBookRatingQuery,
  clearBookFile,
  touchBookLastOpened,
} from '@/db/queries';

export async function createBook(prevState: any, formData: FormData) {
  const session = await getSession();
  if (!session?.id) {
    redirect('/login');
  }

  const title = (formData.get('title') as string || '').trim();
  const author = (formData.get('author') as string || '').trim();
  const coverImage = formData.get('coverImage') as string;
  const totalPagesRaw = formData.get('totalPages');
  const totalPages = totalPagesRaw ? parseInt(totalPagesRaw as string, 10) : null;

  if (!title) {
    return { error: 'Book title is required' };
  }

  // Case-Insensitive Duplicate Check via DAL
  const isDuplicate = await checkBookDuplicate(title, session.id as string);
  if (isDuplicate) {
    return { error: 'This book is already in your library.' };
  }

  try {
    const userId = session.id as string;
    const newBook = await insertBook({
      title,
      author,
      coverImage,
      totalPages,
      userId,
    });

    // Run Gemini highlight & quotes generation in the background after redirecting
    // so adding a book is instant and completely resilient to AI failures.
    after(async () => {
      try {
        await generateAndSaveBookInsights(newBook.id, userId, newBook.title, newBook.author);
      } catch (bgErr) {
        console.warn('Background book insight generation failed (book saved safely):', bgErr);
      }
    });
    
    revalidatePath('/dashboard');
    revalidatePath('/library');
    redirect('/library');
  } catch (error) {
    if ((error as any).digest?.startsWith('NEXT_REDIRECT')) throw error;
    return { error: 'Failed to create book' };
  }
}

export async function deleteBook(id: string) {
  const session = await getSession();
  if (!session?.id) {
    return { error: 'Unauthorized' };
  }

  try {
    const book = await getBookById(id, session.id as string);

    if (book?.fileUrl) {
      try {
        await del(book.fileUrl);
      } catch (e) {
        console.error('Failed to delete blob from Vercel during book deletion:', e);
      }
    }

    await deleteBookQuery(id, session.id as string);
    
    revalidatePath('/dashboard');
    revalidatePath('/library');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete book' };
  }
}

export async function updateBookNotes(bookId: string, notes: string) {
  const session = await getSession();
  if (!session?.id) {
    return { error: 'Unauthorized' };
  }

  try {
    await updateBookNotesQuery(bookId, session.id as string, notes);
    revalidatePath(`/books/${bookId}`);
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update notes' };
  }
}

export async function updateBookDetails(
  bookId: string, 
  title: string, 
  author: string, 
  totalPages: number,
  pdfPageOffset?: number
) {
  const session = await getSession();
  if (!session?.id) {
    return { error: 'Unauthorized' };
  }

  try {
    await updateBookQuery(bookId, session.id as string, { 
      title, 
      author, 
      totalPages,
      ...(pdfPageOffset !== undefined ? { pdfPageOffset } : {})
    });
    revalidatePath(`/books/${bookId}`);
    revalidatePath('/dashboard');
    revalidatePath('/library');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update book details' };
  }
}

export async function setBookPdfPageOffset(bookId: string, offset: number) {
  const session = await getSession();
  if (!session?.id) {
    return { error: 'Unauthorized' };
  }

  try {
    await updateBookQuery(bookId, session.id as string, { pdfPageOffset: Math.max(0, offset) });
    revalidatePath(`/books/${bookId}`);
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update page offset' };
  }
}

export async function getBookNotes(bookId: string) {
  const session = await getSession();
  if (!session?.id) {
    return { error: 'Unauthorized' };
  }

  try {
    const notes = await getBookNotesQuery(bookId, session.id as string);
    return { success: true, notes };
  } catch (error) {
    return { error: 'Failed to fetch notes' };
  }
}

export async function saveLibraryOrder(
  orderedItems: { id: string; type: 'book' | 'paper' }[]
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  const userId = session.id as string;

  try {
    await Promise.all(
      orderedItems.map((item, idx) => {
        const position = idx + 1;
        if (item.type === 'book') {
          return db
            .update(books)
            .set({ sortOrder: position })
            .where(and(eq(books.id, item.id), eq(books.userId, userId)));
        }
        return db
          .update(papers)
          .set({ sortOrder: position })
          .where(and(eq(papers.id, item.id), eq(papers.userId, userId)));
      })
    );

    revalidatePath('/library');
    return { success: true };
  } catch (error) {
    console.error('Failed to save library order:', error);
    return { error: 'Failed to save shelf order' };
  }
}

function isValidHalfStarRating(rating: number): boolean {
  return (
    typeof rating === 'number' &&
    Number.isFinite(rating) &&
    rating >= 0.5 &&
    rating <= 5 &&
    Number.isInteger(rating * 2)
  );
}

export async function setBookCompleted(
  bookId: string,
  isCompleted: boolean,
  rating?: number | null
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  if (rating !== undefined && rating !== null && !isValidHalfStarRating(rating)) {
    return { error: 'Rating must be between 0.5 and 5 stars in 0.5 increments' };
  }

  try {
    const updated = await toggleBookCompletionQuery(
      bookId,
      session.id as string,
      isCompleted,
      isCompleted ? rating : undefined
    );
    if (!updated) return { error: 'Book not found' };

    revalidatePath(`/books/${bookId}`);
    revalidatePath('/library');
    revalidatePath('/dashboard');
    return {
      success: true,
      isCompleted: updated.isCompleted,
      completedAt: updated.completedAt,
      rating: updated.rating,
    };
  } catch (error) {
    return { error: 'Failed to update completion status' };
  }
}

export async function rateBook(bookId: string, rating: number | null) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  if (rating !== null && !isValidHalfStarRating(rating)) {
    return { error: 'Rating must be between 0.5 and 5 stars in 0.5 increments' };
  }

  try {
    const updated = await updateBookRatingQuery(bookId, session.id as string, rating);
    if (!updated) return { error: 'Book not found' };

    revalidatePath(`/books/${bookId}`);
    revalidatePath('/library');
    revalidatePath('/dashboard');
    return { success: true, rating: updated.rating };
  } catch (error) {
    return { error: 'Failed to save rating' };
  }
}

export async function updateBookProgress(bookId: string, pageNumber: number) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    await updateBookCurrentPage(bookId, session.id as string, pageNumber);
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update progress' };
  }
}

export async function removeBookFile(bookId: string) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const book = await getBookById(bookId, session.id as string);

    if (book?.fileUrl) {
      try {
        await del(book.fileUrl);
      } catch (e) {
        console.error('Failed to delete blob from Vercel:', e);
      }
    }

    await clearBookFile(bookId, session.id as string);
    revalidatePath(`/books/${bookId}`);
    return { success: true };
  } catch (error) {
    return { error: 'Failed to remove file' };
  }
}

export async function touchBookAccess(bookId: string) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    await touchBookLastOpened(bookId);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update access time' };
  }
}
