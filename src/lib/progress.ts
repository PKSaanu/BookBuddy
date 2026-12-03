export interface ProgressInput {
  isCompleted?: boolean | null;
  totalPages?: number | null;
  pdfPageCount?: number | null;
  pdfPageOffset?: number | null;
  maxTranslatedPage?: number | null;
  currentPage?: number | null;
}

export interface ProgressResult {
  effectiveTotalPages: number | null;
  highestPage: number;
  progressPercent: number;
  isNearEnd: boolean;
}

/**
 * Computes reading progress from both translated page numbers and tracked PDF/reader pages,
 * while respecting explicit user completion regardless of back-matter pages.
 */
export function calculateReadingProgress({
  isCompleted,
  totalPages,
  pdfPageCount,
  pdfPageOffset,
  maxTranslatedPage,
  currentPage,
}: ProgressInput): ProgressResult {
  const offset = pdfPageOffset || 0;
  const effectiveTotalPages =
    totalPages ||
    (pdfPageCount ? Math.max(1, pdfPageCount - offset) : null);

  // currentPage defaults to 1 and stores raw PDF page; normalize with offset when > 1
  const trackedPage =
    currentPage && currentPage > 1 ? Math.max(1, currentPage - offset) : 0;
  const highestPage = Math.max(maxTranslatedPage || 0, trackedPage);

  if (isCompleted) {
    return {
      effectiveTotalPages,
      highestPage: effectiveTotalPages ? Math.max(highestPage, effectiveTotalPages) : highestPage,
      progressPercent: 100,
      isNearEnd: false,
    };
  }

  const progressPercent = effectiveTotalPages
    ? Math.min(100, Math.round((highestPage / effectiveTotalPages) * 100))
    : 0;

  // Prompt when user reaches >= 85% or within 30 pages of the back cover
  const isNearEnd =
    Boolean(effectiveTotalPages) &&
    highestPage > 0 &&
    (progressPercent >= 85 || (effectiveTotalPages! - highestPage <= 30 && effectiveTotalPages! > 20));

  return {
    effectiveTotalPages,
    highestPage,
    progressPercent,
    isNearEnd,
  };
}
