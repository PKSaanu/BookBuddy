'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconNotes, IconChevronRight, IconTrash, IconArrowLeft, IconEdit, IconBook, IconLoader, IconFileUpload, IconMessageChatbot, IconChevronLeft, IconChevronDown, IconArrowsDiagonalMinimize2, IconCheck, IconCircleCheck } from '@tabler/icons-react';
import { StarRating, formatStarRating, getRatingLabel } from '@/components/star-rating';
import Link from 'next/link';
import TranslationPanel from './translation-panel';
import CurationList from './curation-list';
import BookNotes from './book-notes';
import { DeleteBookButton } from './delete-book-button';
import { EditBookModal } from './edit-book-modal';
import { getBookNotes, removeBookFile, touchBookAccess, setBookCompleted, rateBook } from '@/actions/books';
import dynamic from 'next/dynamic';
import BookChat from './book-chat';
import ExportRibbon from '@/components/export-ribbon';
import NearEndPrompt from '@/components/near-end-prompt';
import FinishConfirmModal from '@/components/finish-confirm-modal';
import { useToast } from '@/components/toast-provider';
import { calculateReadingProgress } from '@/lib/progress';

const PdfReader = dynamic(() => import('./pdf-reader'), { 
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-[300] bg-[#1a1c1e] flex flex-col items-center justify-center">
       <IconLoader className="animate-spin text-indigo-500 w-12 h-12 mb-4" />
       <p className="text-slate-500 font-medium font-serif italic">Summoning your book...</p>
    </div>
  )
});


interface BookContentProps {
  book: {
    id: string;
    title: string;
    author?: string | null;
    coverImage?: string | null;
    totalPages?: number | null;
    pdfPageCount?: number | null;
    pdfPageOffset?: number | null;
    userId: string;
    fileUrl?: string | null;
    currentPage?: number | null;
    isCompleted?: boolean;
    completedAt?: Date | null;
    rating?: number | null;
    aiDescription?: string | null;
    createdAt: Date;
  };
  session: any;
  vocab: any[];
  progressPercent: number;
  preferredLanguage?: string;
}

export default function BookContent({ 
  book, 
  session, 
  vocab, 
  progressPercent, 
  preferredLanguage = 'Tamil'
}: BookContentProps) {
  const [mounted, setMounted] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    window.scrollTo(0, 0);
    const scrollContainer = document.getElementById('book-content-scroll');
    if (scrollContainer) scrollContainer.scrollTop = 0;

    // Proactively fetch notes so they're available for ExportRibbon
    const loadNotes = async () => {
      if (fetchedNotes === null) {
        setIsLoadingNotes(true);
        const result = await getBookNotes(book.id);
        if (result.success) {
          setFetchedNotes(result.notes || '');
        }
        setIsLoadingNotes(false);
      }
    };
    loadNotes();
    touchBookAccess(book.id);
  }, [book.id]);
  const [fetchedNotes, setFetchedNotes] = useState<string | null>(null);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  
  // Local state for book details to allow instant updates
  const [currentBook, setCurrentBook] = useState(book);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [localFileUrl, setLocalFileUrl] = useState(book.fileUrl);
  const { toast } = useToast();
  const [localCurrentPage, setLocalCurrentPage] = useState(book.currentPage || 1);
  const [isUploading, setIsUploading] = useState(false);
  const [isTogglingCompleted, setIsTogglingCompleted] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const [isPromptDismissed, setIsPromptDismissed] = useState(false);

  const [selectedText, setSelectedText] = useState('');
  const [selectedPage, setSelectedPage] = useState<number | undefined>(undefined);


  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bookId', book.id);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.fileUrl) {
        setLocalFileUrl(data.fileUrl);
        if (data.pdfPageCount) {
          setCurrentBook(prev => ({ ...prev, pdfPageCount: data.pdfPageCount }));
        }
        toast.success('PDF uploaded and ready to read inside BookBuddy.', 'PDF Attached');
      } else {
        toast.error(data.error || 'Could not upload your PDF file.', 'Upload Failed', 4500);
      }
    } catch {
      toast.error('Network error while uploading your PDF file.', 'Upload Failed', 4500);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = async () => {
    if (!confirm('Are you sure you want to remove the uploaded PDF? Your reading progress will be reset.')) return;
    
    const res = await removeBookFile(book.id);
    if (res.success) {
      setLocalFileUrl(null);
      setLocalCurrentPage(1);
      setCurrentBook(prev => ({ ...prev, pdfPageCount: null }));
      toast.info('PDF removed from this book.', 'PDF Removed');
    } else {
      toast.error(res.error || 'Failed to remove PDF.', 'Removal Failed', 4500);
    }
  };



  const toggleNotes = async () => {
    const nextState = !isNotesOpen;
    setIsNotesOpen(nextState);

    if (nextState && fetchedNotes === null) {
      setIsLoadingNotes(true);
      const result = await getBookNotes(book.id);
      if (result.success) {
        setFetchedNotes(result.notes || '');
      }
      setIsLoadingNotes(false);
    }
  };

  const [isSavingRating, setIsSavingRating] = useState(false);

  const handleToggleCompleted = async (nextCompleted?: boolean, rating?: number | null) => {
    const targetState = typeof nextCompleted === 'boolean' ? nextCompleted : !currentBook.isCompleted;
    setIsTogglingCompleted(true);
    try {
      const res = await setBookCompleted(book.id, targetState, targetState ? rating : undefined);
      if (res.success) {
        setCurrentBook((prev) => ({
          ...prev,
          isCompleted: targetState,
          completedAt: targetState ? new Date() : null,
          ...(targetState && res.rating !== undefined ? { rating: res.rating } : {}),
        }));
        if (targetState) {
          const ratingNote = res.rating ? ` (${res.rating}/5 stars)` : '';
          toast.success(
            `Well done completing “${currentBook.title}”${ratingNote}! Every word you gathered stays ready in your vault for spaced recall.`,
            'Congratulations, Scholar!',
            4200,
            'trophy'
          );
        } else {
          toast.info('Reopened so you can continue tracking new pages.', 'Reading Resumed', 3000);
        }
        setIsFinishModalOpen(false);
      } else {
        toast.error(res.error || 'Failed to update status.', 'Update Failed', 4000);
      }
    } finally {
      setIsTogglingCompleted(false);
    }
  };

  const handleInlineRate = async (nextRating: number | null) => {
    if (isSavingRating) return;
    const prevRating = currentBook.rating ?? null;
    if (prevRating === nextRating) return;
    setCurrentBook((prev) => ({ ...prev, rating: nextRating }));
    setIsSavingRating(true);
    try {
      const res = await rateBook(book.id, nextRating);
      if (res.success) {
        toast.success(
          nextRating
            ? `Rated “${currentBook.title}” ${formatStarRating(nextRating)} out of 5 stars.`
            : 'Book rating cleared.',
          'Rating Saved',
          2600
        );
      } else {
        setCurrentBook((prev) => ({ ...prev, rating: prevRating }));
        toast.error(res.error || 'Failed to save rating.', 'Save Failed', 3500);
      }
    } finally {
      setIsSavingRating(false);
    }
  };

  // Re-calculate progress if book details or completion state change
  const maxPage = vocab.reduce((max, t) => Math.max(max, t.pageNumber || 0), 0);
  const {
    effectiveTotalPages,
    highestPage,
    progressPercent: progressPercentValue,
    isNearEnd,
  } = calculateReadingProgress({
    isCompleted: currentBook.isCompleted,
    totalPages: currentBook.totalPages,
    pdfPageCount: currentBook.pdfPageCount,
    pdfPageOffset: currentBook.pdfPageOffset,
    maxTranslatedPage: maxPage,
    currentPage: localCurrentPage,
  });

  return (
    <div className="flex h-[calc(100vh-80px)] md:h-screen w-full overflow-hidden relative">
      {/* Main Content Area */}
      <motion.div 
        id="book-content-scroll"
        layout
        className="flex-1 h-full overflow-y-auto md:px-12 md:py-10 xl:px-16 xl:py-12 relative"
      >
        {/* Mobile Action Ribbon (Visible only < md) - Flush to container top */}
        <div className="md:hidden flex w-full bg-[#10175b] text-white overflow-x-auto hide-scrollbar border-b border-[#10175b]/80 shadow-md">
            <Link href="/library" className="flex-1 flex items-center justify-center py-4 px-2 border-r border-white/10 active:bg-white/10 transition-colors shrink-0 min-w-[64px]">
              <IconArrowLeft className="w-6 h-6 text-white/80" />
            </Link>
            
            <button onClick={() => setIsEditModalOpen(true)} className="flex-1 flex items-center justify-center py-4 px-2 border-r border-white/10 active:bg-white/10 transition-colors shrink-0 min-w-[64px]">
              <IconEdit className="w-6 h-6 text-white/80" />
            </button>

            <button onClick={toggleNotes} className={`flex-1 flex items-center justify-center py-4 px-2 border-r border-white/10 transition-colors shrink-0 min-w-[64px] ${isNotesOpen ? 'bg-white/20' : 'active:bg-white/10'}`}>
              <IconNotes className="w-6 h-6 text-white/80" />
            </button>
            
            <DeleteBookButton bookId={book.id} bookTitle={currentBook.title} variant="ribbon" />

            <button
              onClick={() => setIsFinishModalOpen(true)}
              disabled={isTogglingCompleted}
              title={currentBook.isCompleted ? 'Marked as Finished' : 'Mark as Finished'}
              className={`flex-1 flex items-center justify-center py-4 px-2 border-r border-white/10 transition-colors shrink-0 min-w-[54px] ${currentBook.isCompleted ? 'bg-emerald-600 text-white' : 'active:bg-white/10 text-white/80'}`}
            >
              {isTogglingCompleted ? <IconLoader className="w-5 h-5 animate-spin" /> : <IconCircleCheck className="w-6 h-6" />}
            </button>
            
            <div className="flex-1 flex items-center justify-center py-4 px-2 bg-[#0f766e] active:bg-[#0f766e]/90 transition-colors shrink-0 min-w-[54px]">
              <span className="text-[14px] font-black">{progressPercentValue}%</span>
            </div>
        </div>

        {/* Padded inner content wrapper for mobile */}
        <div className="px-5 py-8 md:p-0">
        {/* Export Archive Ribbon - Now inside scrollable area */}
        <ExportRibbon 
          title={currentBook.title}
          author={currentBook.author}
          vocab={vocab}
          notes={fetchedNotes}
          isChatOpen={isChatOpen}
        />

        <div className="max-w-[900px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="hidden md:flex items-center justify-between w-full mb-6">
              <Link href="/library" className="inline-flex items-center text-[10px] md:text-[12px] font-bold text-[#10175b] hover:text-[#1a2066] transition-colors group uppercase tracking-[0.1em]">
                <IconArrowLeft className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform" />
                Back to Library
              </Link>
              
              <div className="flex items-center gap-3 md:gap-4">
                <button 
                   onClick={() => setIsEditModalOpen(true)}
                   className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all duration-300 border-2 bg-white text-slate-500 border-slate-200 hover:border-[#10175b] hover:text-[#10175b] shadow-sm"
                >
                  <IconEdit className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden xs:inline">Edit Details</span>
                </button>

                <button 
                   onClick={toggleNotes}
                   className={`inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all duration-300 border-2 ${isNotesOpen ? 'bg-[#10175b] text-white border-[#10175b]' : 'bg-white text-[#10175b] border-slate-200 hover:border-[#10175b] shadow-sm'}`}
                >
                  <IconNotes className="w-3.5 h-3.5 md:w-4 md:h-4" strokeWidth={isNotesOpen ? 3 : 2} />
                  <span className="hidden xs:inline">{isNotesOpen ? 'Hide Notes' : 'Notes'}</span>
                </button>
                
                <DeleteBookButton bookId={book.id} bookTitle={currentBook.title} />

                <button
                  type="button"
                  onClick={() => setIsFinishModalOpen(true)}
                  disabled={isTogglingCompleted}
                  title={currentBook.isCompleted ? 'Marked as finished — click to reopen' : 'Mark book as finished'}
                  className={`inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all duration-300 border-2 shadow-sm cursor-pointer ${
                    currentBook.isCompleted
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#0f766e] hover:text-[#0f766e]'
                  }`}
                >
                  {isTogglingCompleted ? <IconLoader className="w-3.5 h-3.5 animate-spin" /> : <IconCircleCheck className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                  <span>{currentBook.isCompleted ? 'Finished' : 'Mark Finished'}</span>
                </button>
                
                <div className="bg-[#0f766e] text-white text-[9px] md:text-[11px] font-bold tracking-[0.1em] uppercase px-3 md:px-4 py-1.5 rounded-full shadow-sm">
                  {progressPercentValue}%
                </div>

                {/* PDF Control Buttons - Desktop Only */}
                <div className="flex items-center gap-3">
                  {localFileUrl ? (
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsReaderOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest bg-[#10175b] text-white border-2 border-[#10175b] hover:bg-white hover:text-[#10175b] transition-all shadow-md group"
                      >
                        <IconBook className="w-4 h-4" />
                        Read Book
                      </button>
                    </div>

                  ) : (

                    <div className="relative">
                      <input 
                        type="file" 
                        accept=".pdf" 
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={isUploading}
                      />
                      <button 
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest bg-white text-[#10175b] border-2 border-[#10175b] hover:bg-[#10175b] hover:text-white transition-all shadow-sm"
                      >
                        {isUploading ? <IconLoader className="animate-spin w-4 h-4" /> : <IconFileUpload className="w-4 h-4" />}

                        {isUploading ? 'Uploading...' : 'Upload PDF'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            
            <div className="flex flex-col border-b border-slate-200/50 pb-8">
              <h1
                onClick={() => currentBook.aiDescription && setIsDescriptionOpen((prev) => !prev)}
                className={`text-3xl sm:text-5xl md:text-6xl font-serif text-[#171717] font-bold tracking-tight mb-4 leading-[1.2] ${
                  currentBook.aiDescription ? 'cursor-pointer hover:text-[#10175b] transition-colors' : ''
                }`}
              >
                {currentBook.title}
              </h1>
              
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                <p className="text-base md:text-lg text-slate-600 font-serif italic tracking-wide">
                  {currentBook.author || 'Unknown Author'}
                </p>
                
                <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                  <span className="hidden sm:inline text-slate-300 font-sans font-normal">•</span>
                  <div className="inline-flex items-center gap-1.5">
                    <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-[#10175b] bg-[#10175b]/5 sm:bg-transparent px-2 sm:px-0 py-0.5 sm:py-0 rounded-md">
                      {effectiveTotalPages ? `${effectiveTotalPages} Total Pages` : 'Page tracking enabled'}
                    </p>
                    {currentBook.aiDescription && (
                      <button
                        type="button"
                        aria-label={isDescriptionOpen ? 'Hide book description' : 'Show book description'}
                        aria-expanded={isDescriptionOpen}
                        onClick={() => setIsDescriptionOpen((prev) => !prev)}
                        className={`inline-flex items-center justify-center p-1 -m-0.5 rounded transition-colors cursor-pointer ${
                          isDescriptionOpen ? 'text-[#10175b]' : 'text-slate-400 hover:text-[#10175b]'
                        }`}
                      >
                        <IconChevronDown
                          size={14}
                          strokeWidth={2.2}
                          className={`transition-transform duration-200 ${isDescriptionOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                  {currentBook.isCompleted && (
                    <span className="border border-red-600/70 text-red-700 bg-red-50/70 text-[9px] font-mono font-black uppercase tracking-widest px-2 py-0.5 rounded-sm">
                      Finished
                    </span>
                  )}
                </div>
              </div>

              {currentBook.isCompleted && (
                <div className="mt-5 w-full sm:w-fit rounded-2xl bg-white/90 border border-slate-200/80 px-3.5 py-3 sm:px-4 sm:py-2.5 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#10175b]/60">
                      Your Rating
                    </span>
                    <span
                      className={`sm:hidden text-[11px] font-bold ${
                        currentBook.rating ? 'text-amber-600' : 'text-slate-400'
                      }`}
                    >
                      {currentBook.rating
                        ? `${formatStarRating(currentBook.rating)}/5 • ${getRatingLabel(currentBook.rating)}`
                        : 'Tap stars for .5'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <StarRating
                      value={currentBook.rating}
                      onChange={handleInlineRate}
                      disabled={isSavingRating}
                      size="md"
                    />

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isSavingRating || !currentBook.rating}
                        onClick={() =>
                          handleInlineRate(
                            currentBook.rating && currentBook.rating > 0.5
                              ? currentBook.rating - 0.5
                              : null
                          )
                        }
                        aria-label="Decrease rating by 0.5"
                        className="h-7 px-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-[10px] font-mono font-bold transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        -0.5
                      </button>
                      <button
                        type="button"
                        disabled={isSavingRating || (currentBook.rating ?? 0) >= 5}
                        onClick={() =>
                          handleInlineRate(Math.min(5, (currentBook.rating ?? 0) + 0.5))
                        }
                        aria-label="Increase rating by 0.5"
                        className="h-7 px-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-[10px] font-mono font-bold transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        +0.5
                      </button>
                    </div>
                  </div>

                  <span
                    className={`hidden sm:inline text-xs font-bold whitespace-nowrap ${
                      currentBook.rating ? 'text-amber-600' : 'text-slate-400'
                    }`}
                  >
                    {currentBook.rating
                      ? `${formatStarRating(currentBook.rating)}/5 • ${getRatingLabel(currentBook.rating)}`
                      : 'Unrated'}
                  </span>
                </div>
              )}

              <AnimatePresence initial={false}>
                {currentBook.aiDescription && isDescriptionOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <p className="text-sm sm:text-base text-slate-600 font-sans leading-relaxed max-w-2xl bg-white/80 border border-slate-200/80 rounded-xl px-4 py-3 shadow-2xs">
                      {currentBook.aiDescription}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <NearEndPrompt
            visible={Boolean(isNearEnd && !isPromptDismissed)}
            highestPage={highestPage}
            totalPages={effectiveTotalPages}
            itemType="book"
            isSubmitting={isTogglingCompleted}
            onMarkFinished={() => setIsFinishModalOpen(true)}
            onDismiss={() => setIsPromptDismissed(true)}
          />

          {/* ... existing panels ... */}
          <div className="mb-12">
            <TranslationPanel 
              bookId={book.id} 
              preferredLanguage={preferredLanguage} 
              externalText={selectedText}
              externalPageNumber={selectedPage}
              totalPages={effectiveTotalPages}
            />
          </div>


          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#10175b]/50">Your Saved Curation</h2>
              <div className="h-[1px] flex-1 bg-[#10175b]/10 ml-4 md:ml-8" />
            </div>
            <CurationList 
              vocab={vocab as any} 
              bookId={book.id} 
              totalPages={effectiveTotalPages}
            />
          </div>
        </div>
        </div>
      </motion.div>

      {/* Right Sidebar: AI Chat companion (Retractable) */}
      <AnimatePresence mode="wait">
        {isChatOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: typeof window !== 'undefined' && window.innerWidth > 1280 ? 420 : 380, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="hidden lg:block h-full border-l border-slate-100 bg-white shrink-0 z-50 relative overflow-hidden shadow-2xl"
          >
            <div className="w-[380px] xl:w-[420px] h-full">
              <div className="h-full w-full">
                <BookChat 
                  bookId={currentBook.id}
                  bookTitle={currentBook.title} 
                  bookAuthor={currentBook.author} 
                  preferredLanguage={mounted ? preferredLanguage : undefined}
                  onClose={() => setIsChatOpen(false)}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Handle for Dashboard Chat */}
      {!isChatOpen && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden lg:flex fixed right-0 top-24 flex-col items-center z-40"
        >
          <button
            onClick={() => setIsChatOpen(true)}
            className="w-12 h-12 bg-[#10175b] text-white flex flex-col items-center justify-center rounded-l-2xl shadow-lg border border-white/10 border-r-0 group overflow-hidden transition-all hover:w-14"
            title="Open Book Buddy"
          >
            <IconMessageChatbot size={22} />
          </button>
        </motion.div>
      )}    

      {/* Modals & Panels */}
      {isEditModalOpen && (
        <EditBookModal 
          book={currentBook as any} 
          onClose={() => setIsEditModalOpen(false)} 
          onUpdate={(t, a, p, offset) => {
            setCurrentBook({ 
              ...currentBook, 
              title: t, 
              author: a, 
              totalPages: p,
              pdfPageOffset: offset !== undefined ? offset : currentBook.pdfPageOffset 
            });
          }}
        />
      )}

      <AnimatePresence>
        {isNotesOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNotesOpen(false)}
              className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 w-[92%] md:w-[60%] lg:w-[50%] xl:w-[45%] h-[100dvh] z-[101]"
            >
              <BookNotes 
                bookId={book.id} 
                initialNotes={fetchedNotes} 
                isLoading={isLoadingNotes}
                onClose={() => setIsNotesOpen(false)}
                onSave={(newNotes) => setFetchedNotes(newNotes)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isReaderOpen && localFileUrl && (
          <PdfReader 
            fileUrl={localFileUrl} 
            bookId={book.id}
            bookTitle={currentBook.title}
            bookAuthor={currentBook.author}
            preferredLanguage={session.preferredLanguage as string}
            initialPage={localCurrentPage}
            pdfPageOffset={currentBook.pdfPageOffset || 0}
            bookTotalPages={effectiveTotalPages}
            onOffsetChange={(newOffset) => {
              setCurrentBook(prev => ({ ...prev, pdfPageOffset: newOffset }));
            }}
            savedVocab={vocab}
            onClose={() => setIsReaderOpen(false)}
            onPageChange={(page) => setLocalCurrentPage(page)}
            onFileRemoved={() => {
              setLocalFileUrl(null);
              setLocalCurrentPage(1);
              setCurrentBook(prev => ({ ...prev, pdfPageCount: null, pdfPageOffset: 0 }));
            }}
            onTranslate={(text, page) => {
              setSelectedText(text);
              setSelectedPage(page);
              // Reader no longer closes automatically to preserve progress
            }}
          />
        )}
      </AnimatePresence>

      <FinishConfirmModal
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        onConfirm={(rating) => handleToggleCompleted(undefined, rating)}
        title={currentBook.title}
        itemType="book"
        isCompleted={Boolean(currentBook.isCompleted)}
        isSubmitting={isTogglingCompleted}
        initialRating={currentBook.rating ?? null}
      />
    </div>

  );
}
