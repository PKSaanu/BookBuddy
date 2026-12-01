'use server';

import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import {
  getBookById,
  upsertBookTranslation,
  updateBookTranslationPage as updateBookTranslationPageQuery,
  deleteBookTranslation,
  getLatestBookTranslations,
} from '@/db/queries';

export async function saveTranslation(
  bookId: string,
  originalText: string,
  translatedText: string,
  language: string,
  pageNumber?: number
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  // Verify book belongs to user
  const book = await getBookById(bookId, session.id as string);
  if (!book) {
    return { error: 'Book not found or unauthorized' };
  }

  if (!pageNumber || pageNumber <= 0) {
    return { error: 'A valid Page Number is required to save this curation.' };
  }

  try {
    const { translation, isUpdate, alreadyExists, existingPage } = await upsertBookTranslation({
      bookId,
      userId: session.id as string,
      originalText,
      translatedText,
      language,
      pageNumber,
    });

    if (!alreadyExists) {
      revalidatePath(`/books/${bookId}`);
    }
    return { 
      success: true, 
      translation, 
      isUpdate, 
      alreadyExists: !!alreadyExists, 
      existingPage 
    };
  } catch (error) {
    console.error('Failed to save translation:', error);
    return { error: 'Failed to save translation' };
  }
}

export async function updateTranslationPage(
  id: string,
  bookId: string,
  pageNumber: number
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
    return { error: 'Please enter a valid page number (1 or higher).' };
  }

  try {
    const book = await getBookById(bookId, session.id as string);
    if (!book) {
      return { error: 'Book not found or unauthorized' };
    }

    const effectiveTotalPages =
      book.totalPages ||
      (book.pdfPageCount ? Math.max(1, book.pdfPageCount - (book.pdfPageOffset || 0)) : null);

    if (effectiveTotalPages && pageNumber > effectiveTotalPages) {
      return { error: `Page number cannot exceed total page count of ${effectiveTotalPages}.` };
    }

    const updated = await updateBookTranslationPageQuery(id, bookId, session.id as string, pageNumber);
    if (!updated) {
      return { error: 'Translation entry not found.' };
    }

    revalidatePath(`/books/${bookId}`);
    revalidatePath('/library');
    revalidatePath('/dashboard');
    return { success: true, translation: updated };
  } catch (error) {
    console.error('Failed to update translation page:', error);
    return { error: 'Failed to update page number.' };
  }
}

export async function deleteTranslation(id: string, bookId: string) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const book = await getBookById(bookId, session.id as string);
    if (!book) return { error: 'Unauthorized' };

    await deleteBookTranslation(id, bookId, session.id as string);
    revalidatePath(`/books/${bookId}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to delete translation:', error);
    return { error: 'Failed to delete translation' };
  }
}

export async function getLatestTranslations(bookId: string, limit = 10) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const history = await getLatestBookTranslations(bookId, session.id as string, limit);
    return { success: true, history };
  } catch (error) {
    console.error('Failed to fetch history:', error);
    return { error: 'Failed to fetch history' };
  }
}
