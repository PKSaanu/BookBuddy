'use server';

import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import {
  getPaperById,
  upsertPaperTranslation,
  updatePaperTranslationPage as updatePaperTranslationPageQuery,
  deletePaperTranslation,
  getLatestPaperTranslations,
} from '@/db/queries';

export async function saveTranslation(
  paperId: string,
  originalText: string,
  translatedText: string,
  language: string,
  pageNumber: number
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const paper = await getPaperById(paperId, session.id as string);
    if (!paper) {
      return { error: 'Unauthorized or paper not found' };
    }

    const { translation, isUpdate, alreadyExists, existingPage } = await upsertPaperTranslation({
      paperId,
      userId: session.id as string,
      originalText,
      translatedText,
      language,
      pageNumber,
    });

    if (!alreadyExists) {
      revalidatePath(`/papers/${paperId}`);
    }
    return { 
      success: true, 
      translation, 
      isUpdate, 
      alreadyExists: !!alreadyExists, 
      existingPage 
    };
  } catch (error) {
    console.error('Failed to save paper translation:', error);
    return { error: 'Failed to save translation' };
  }
}

export async function updateTranslationPage(
  id: string,
  paperId: string,
  pageNumber: number
) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
    return { error: 'Please enter a valid page number (1 or higher).' };
  }

  try {
    const paper = await getPaperById(paperId, session.id as string);
    if (!paper) {
      return { error: 'Paper not found or unauthorized' };
    }

    const effectiveTotalPages =
      paper.totalPages ||
      (paper.pdfPageCount ? Math.max(1, paper.pdfPageCount - (paper.pdfPageOffset || 0)) : null);

    if (effectiveTotalPages && pageNumber > effectiveTotalPages) {
      return { error: `Page number cannot exceed total page count of ${effectiveTotalPages}.` };
    }

    const updated = await updatePaperTranslationPageQuery(id, paperId, session.id as string, pageNumber);
    if (!updated) {
      return { error: 'Translation entry not found.' };
    }

    revalidatePath(`/papers/${paperId}`);
    revalidatePath('/library');
    revalidatePath('/dashboard');
    return { success: true, translation: updated };
  } catch (error) {
    console.error('Failed to update paper translation page:', error);
    return { error: 'Failed to update page number.' };
  }
}

export async function deleteTranslation(id: string, paperId: string) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const paper = await getPaperById(paperId, session.id as string);
    if (!paper) return { error: 'Unauthorized or paper not found' };

    await deletePaperTranslation(id, paperId, session.id as string);
    revalidatePath(`/papers/${paperId}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to delete paper translation:', error);
    return { error: 'Failed to delete translation' };
  }
}

export async function getLatestTranslations(paperId: string) {
  const session = await getSession();
  if (!session?.id) return { error: 'Unauthorized' };

  try {
    const history = await getLatestPaperTranslations(paperId, session.id as string, 10);
    return { success: true, history };
  } catch (error) {
    console.error('Failed to fetch paper history:', error);
    return { error: 'Failed' };
  }
}
