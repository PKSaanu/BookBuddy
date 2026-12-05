'use client';

import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconBooks, IconFlask, IconGripVertical } from '@tabler/icons-react';
import { BookCover } from '@/components/book-cover';
import { StarRating, formatStarRating } from '@/components/star-rating';

export interface LibraryItem {
  id: string;
  title: string;
  author: string | null;
  coverImage?: string | null;
  totalPages?: number | null;
  pdfPageCount?: number | null;
  pdfPageOffset?: number | null;
  year?: number | null;
  type: 'book' | 'paper';
  translationCount: number;
  maxPage: number;
  isCompleted?: boolean;
  completedAt?: string | null;
  rating?: number | null;
  sortOrder?: number | null;
}

interface LibraryCardContentProps {
  item: LibraryItem;
  index: number;
  isReorderMode: boolean;
  isOverlay?: boolean;
}

/**
 * Shared visual card for books and papers used both inside the sortable grid
 * and inside the floating DragOverlay.
 */
export function LibraryCardVisual({
  item,
  index,
  isReorderMode,
  isOverlay = false,
}: LibraryCardContentProps) {
  const effectiveTotalPages =
    item.totalPages ||
    (item.pdfPageCount ? Math.max(1, item.pdfPageCount - (item.pdfPageOffset || 0)) : null);

  return (
    <div className="flex flex-col w-full select-none">
      {/* Cover Container */}
      <div
        style={{ containerType: 'inline-size' }}
        className={`relative aspect-[2/3] mb-6 rounded-2xl overflow-hidden isolate transform-gpu backface-hidden transition-all duration-300 bg-white ${
          isOverlay
            ? 'ring-2 ring-[#10175b]/40'
            : isReorderMode
              ? 'ring-2 ring-[#10175b]/15 hover:ring-[#10175b]/45'
              : 'shadow-lg group-hover:shadow-2xl group-hover:scale-[1.03] will-change-transform'
        }`}
      >
        {/* Paper Texture Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')] opacity-20 pointer-events-none mix-blend-overlay z-10 rounded-2xl" />

        {/* Binding Shadow */}
        <div className="absolute inset-y-0 left-0 w-4 bg-black/20 blur-[1px] z-20 rounded-l-2xl" />

        {/* Reorder Position + Drag Handle Badge */}
        {isReorderMode && (
          <div className="absolute top-2.5 left-2.5 right-2.5 z-40 flex items-center justify-between pointer-events-none">
            <span className="inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-lg bg-[#10175b]/85 backdrop-blur-sm text-white text-[10px] font-mono font-black shadow-md border border-white/20">
              #{index + 1}
            </span>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/90 backdrop-blur-sm text-[#10175b] shadow-md border border-slate-200/80">
              <IconGripVertical size={15} strokeWidth={2.5} />
            </span>
          </div>
        )}

        {/* Centered Diagonal Glass Finished Badge with Red Font & Borders */}
        {item.isCompleted && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none select-none p-2">
            <div
              style={{
                fontSize: 'clamp(9px, 7.5cqw, 15px)',
                padding: 'clamp(3px, 2.5cqw, 7px) clamp(10px, 8.5cqw, 20px)',
                borderWidth: 'clamp(1.5px, 1cqw, 2.5px)',
              }}
              className="-rotate-12 border-red-600 bg-white/75 backdrop-blur-[1px] text-red-600 font-mono font-black uppercase tracking-[0.18em] rounded-sm whitespace-nowrap shadow-xs"
            >
              Finished
            </div>
          </div>
        )}

        <BookCover
          src={item.coverImage}
          title={item.title}
          type={item.type}
          index={index}
          className={`rounded-2xl transition-transform duration-500 will-change-transform ${
            isReorderMode || isOverlay ? '' : 'group-hover:scale-110'
          }`}
        />

        {/* Subtle Glint/Shine (normal mode only) */}
        {!isReorderMode && !isOverlay && (
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out z-20" />
        )}

        {/* Hover Overlay (normal mode only) */}
        {!isReorderMode && !isOverlay && (
          <div className="absolute inset-x-0 bottom-0 py-5 bg-white/20 backdrop-blur-md border-t border-white/30 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 flex items-center justify-center z-30">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white drop-shadow-sm">
                Open {item.type === 'book' ? 'Volume' : 'Paper'}
              </span>
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-[#10175b]">
                {item.type === 'book' ? (
                  <IconBooks size={12} strokeWidth={2.5} />
                ) : (
                  <IconFlask size={12} strokeWidth={2.5} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Text Metadata */}
      <div className="flex flex-col space-y-1.5 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`h-[1px] w-4 ${
              item.type === 'book' ? 'bg-slate-300' : 'bg-rose-300'
            } transition-all duration-300 group-hover:w-8 ${
              item.type === 'book' ? 'group-hover:bg-[#10175b]' : 'group-hover:bg-rose-700'
            }`}
          />
          <p
            className={`text-[9px] font-black uppercase tracking-[0.2em] ${
              item.type === 'book' ? 'text-[#10175b]/40' : 'text-rose-700/60'
            } whitespace-nowrap`}
          >
            {item.isCompleted
              ? effectiveTotalPages
                ? `FINISHED • ${effectiveTotalPages} PAGES`
                : 'FINISHED'
              : item.type === 'book'
                ? effectiveTotalPages
                  ? `PAGE ${item.maxPage} / ${effectiveTotalPages}`
                  : 'NEW ARCHIVE'
                : effectiveTotalPages
                  ? `PAGE ${item.maxPage} / ${effectiveTotalPages}`
                  : item.year
                    ? `YEAR ${item.year}`
                    : 'NEW ARCHIVE'}
          </p>
        </div>
        <h3
          className={`text-base md:text-lg font-serif font-bold text-slate-800 leading-tight ${
            item.type === 'book' ? 'group-hover:text-[#10175b]' : 'group-hover:text-rose-700'
          } transition-colors line-clamp-2`}
        >
          {item.title}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold text-slate-400">
            {item.translationCount} WORDS
          </span>
          <div className="w-1 h-1 bg-slate-200 rounded-full" />
          <p className="text-[11px] text-slate-500 font-serif italic truncate flex-1">
            {item.author || 'Anonymous'}
          </p>
          {item.type === 'paper' && (
            <span className="bg-rose-50 text-rose-600 text-[8px] font-black uppercase px-2 py-0.5 rounded-full border border-rose-100 shrink-0">
              Research
            </span>
          )}
        </div>
        {item.type === 'book' && item.isCompleted && typeof item.rating === 'number' && item.rating > 0 && (
          <div
            className="flex items-center gap-1.5 pt-0.5"
            aria-label={`Rated ${formatStarRating(item.rating)} out of 5 stars`}
          >
            <StarRating value={item.rating} readonly size="xs" />
            <span className="text-[9px] font-mono font-bold text-amber-700/85">
              {formatStarRating(item.rating)}/5
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface SortableLibraryCardProps {
  item: LibraryItem;
  index: number;
  isReorderMode: boolean;
}

export function SortableLibraryCard({
  item,
  index,
  isReorderMode,
}: SortableLibraryCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled: !isReorderMode,
    transition: {
      duration: 320,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const href = item.type === 'book' ? `/books/${item.id}` : `/papers/${item.id}`;

  if (isReorderMode) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={`relative touch-none cursor-grab active:cursor-grabbing outline-none rounded-2xl transition-opacity duration-200 ${
          isDragging ? 'z-0' : 'z-10'
        }`}
      >
        {/* Dashed target outline showing exact drop space without background shadow */}
        {isDragging ? (
          <div className="relative pointer-events-none">
            <div className="opacity-0">
              <LibraryCardVisual item={item} index={index} isReorderMode={true} />
            </div>
            <div className="absolute inset-x-0 top-0 aspect-[2/3] rounded-2xl border-2 border-dashed border-[#10175b]/45 bg-[#10175b]/[0.025] flex items-center justify-center p-4">
              <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#10175b]/50 text-center">
                Place Here
              </span>
            </div>
          </div>
        ) : (
          <LibraryCardVisual item={item} index={index} isReorderMode={true} />
        )}
      </div>
    );
  }

  return (
    <Link href={href} className="group flex flex-col">
      <LibraryCardVisual item={item} index={index} isReorderMode={false} />
    </Link>
  );
}
