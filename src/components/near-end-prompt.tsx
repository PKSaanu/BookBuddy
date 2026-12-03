'use client';

import { IconCircleCheck, IconCheck, IconLoader } from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NearEndPromptProps {
  visible: boolean;
  highestPage: number;
  totalPages: number | null;
  itemType: 'book' | 'paper';
  isSubmitting: boolean;
  onMarkFinished: () => void;
  onDismiss: () => void;
}

/**
 * Friendly prompt shown when the user approaches the final 20-30 pages,
 * accounting for back matter (index, references, acknowledgements) or untagged final pages.
 */
export default function NearEndPrompt({
  visible,
  highestPage,
  totalPages,
  itemType,
  isSubmitting,
  onMarkFinished,
  onDismiss,
}: NearEndPromptProps) {
  return (
    <AnimatePresence>
      {visible && totalPages && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.25 }}
          className="mb-8 rounded-2xl bg-gradient-to-r from-[#0f766e]/10 via-[#0f766e]/5 to-white border border-[#0f766e]/25 px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0f766e]/15 text-[#0f766e] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <IconCircleCheck size={18} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#10175b]">
                Near the end — page {highestPage} of {totalPages}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug">
                Many {itemType === 'book' ? 'books' : 'papers'} end their main content before appendices or references. Finished reading this {itemType}?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={onMarkFinished}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f766e] hover:bg-[#0d625b] text-white text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? <IconLoader size={14} className="animate-spin" /> : <IconCheck size={14} strokeWidth={2.5} />}
              <span>Mark Finished</span>
            </button>
            <button
              type="button"
              onClick={onDismiss}
              disabled={isSubmitting}
              aria-label="Dismiss"
              className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs font-semibold transition-colors cursor-pointer"
            >
              Not yet
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
