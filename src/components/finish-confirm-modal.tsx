'use client';

import { useEffect } from 'react';
import { IconBook, IconCircleCheck, IconLoader, IconTrophy } from '@tabler/icons-react';

interface FinishConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  itemType: 'book' | 'paper';
  isCompleted: boolean;
  isSubmitting: boolean;
}

/**
 * Confirmation modal matching DeleteBookButton's sheet styling,
 * used on mobile before marking a book/paper finished or reopening it.
 */
export default function FinishConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemType,
  isCompleted,
  isSubmitting,
}: FinishConfirmModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const noun = itemType === 'book' ? 'book' : 'paper';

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

        <p className="text-slate-600 font-medium mb-8 text-lg leading-relaxed">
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
            onClick={onConfirm}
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
