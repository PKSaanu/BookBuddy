'use client';

import { useEffect, useState } from 'react';
import { IconBook, IconCircleCheck, IconLoader, IconTrophy } from '@tabler/icons-react';
import { StarRating, formatStarRating, getRatingLabel } from '@/components/star-rating';

interface FinishConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (rating?: number | null) => Promise<void> | void;
  title: string;
  itemType: 'book' | 'paper';
  isCompleted: boolean;
  isSubmitting: boolean;
  initialRating?: number | null;
}

/**
 * Confirmation modal matching DeleteBookButton's sheet styling,
 * used before marking a book/paper finished (with .5-star rating for books) or reopening it.
 */
export default function FinishConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemType,
  isCompleted,
  isSubmitting,
  initialRating = null,
}: FinishConfirmModalProps) {
  const [selectedRating, setSelectedRating] = useState<number | null>(initialRating ?? null);

  useEffect(() => {
    if (isOpen) {
      setSelectedRating(initialRating ?? null);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialRating]);

  if (!isOpen) return null;

  const noun = itemType === 'book' ? 'book' : 'paper';
  const showRatingFeedback = itemType === 'book' && !isCompleted;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={() => !isSubmitting && onClose()}
      />

      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#F4F5F6] rounded-[24px] shadow-2xl p-6 sm:p-10 animate-in fade-in zoom-in-95 duration-200">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border ${
            isCompleted
              ? 'bg-[#10175b]/10 text-[#10175b] border-[#10175b]/15'
              : 'bg-emerald-100/70 text-[#0f766e] border-emerald-200/70'
          }`}
        >
          {isCompleted ? <IconBook size={32} strokeWidth={2} /> : <IconTrophy size={32} strokeWidth={2} />}
        </div>

        <h3 className="text-3xl font-serif font-bold text-[#10175b] mb-4">
          {isCompleted ? `Reopen this ${noun}?` : `Finish this ${noun}?`}
        </h3>

        <p className={`text-slate-600 font-medium text-lg leading-relaxed ${showRatingFeedback ? 'mb-6' : 'mb-8'}`}>
          {isCompleted ? (
            <>
              Mark <strong className="text-[#10175b] font-serif font-bold italic">{title}</strong> as currently reading again? Your saved translations and notes will stay right where they are.
            </>
          ) : (
            <>
              Confirm that you have completed <strong className="text-[#10175b] font-serif font-bold italic">{title}</strong>. Progress will lock at 100% and earn the <span className="font-mono font-black uppercase text-red-600 text-sm">Finished</span> stamp in your library.
            </>
          )}
        </p>

        {showRatingFeedback && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 mb-7 shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] text-[#10175b]">
                Rate this book
              </span>
              <span
                className={`text-[11px] font-bold transition-colors ${
                  selectedRating ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                {selectedRating
                  ? `${formatStarRating(selectedRating)}/5 • ${getRatingLabel(selectedRating)}`
                  : 'Optional'}
              </span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <StarRating
                value={selectedRating}
                onChange={setSelectedRating}
                disabled={isSubmitting}
                size="lg"
              />

              <div className="flex items-center justify-between w-full pt-1 text-[10px] text-slate-400">
                <span>Tap star left/right half for .5</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isSubmitting || !selectedRating}
                    onClick={() =>
                      setSelectedRating((prev) =>
                        prev && prev > 0.5 ? prev - 0.5 : null
                      )
                    }
                    aria-label="Decrease rating by 0.5"
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200/80 text-slate-600 font-mono font-bold transition-colors disabled:opacity-35 cursor-pointer"
                  >
                    -0.5
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || (selectedRating ?? 0) >= 5}
                    onClick={() =>
                      setSelectedRating((prev) => Math.min(5, (prev ?? 0) + 0.5))
                    }
                    aria-label="Increase rating by 0.5"
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200/80 text-slate-600 font-mono font-bold transition-colors disabled:opacity-35 cursor-pointer"
                  >
                    +0.5
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-1/2 px-6 py-4 font-bold text-[#10175b] bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl transition-all disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(showRatingFeedback ? selectedRating : undefined)}
            disabled={isSubmitting}
            className={`w-full sm:w-1/2 flex items-center justify-center gap-2 px-6 py-4 font-bold text-white rounded-xl transition-all shadow-lg disabled:opacity-70 disabled:cursor-not-allowed ${
              isCompleted
                ? 'bg-[#10175b] hover:bg-[#1a2066] shadow-[#10175b]/20'
                : 'bg-[#0f766e] hover:bg-[#0d625b] shadow-[#0f766e]/20'
            }`}
          >
            {isSubmitting ? (
              <IconLoader className="w-5 h-5 animate-spin" />
            ) : (
              <IconCircleCheck className="w-5 h-5" />
            )}
            {isCompleted ? 'Yes, reopen it' : 'Yes, mark finished'}
          </button>
        </div>
      </div>
    </div>
  );
}
