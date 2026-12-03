'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { IconBooks, IconArrowsSort, IconCheck, IconLoader } from '@tabler/icons-react';
import { AddBookHeaderButton } from '../dashboard/add-book-header-button';
import { saveLibraryOrder } from '@/actions/books';
import { useToast } from '@/components/toast-provider';
import {
  LibraryItem,
  LibraryCardVisual,
  SortableLibraryCard,
} from './sortable-library-card';

interface LibraryClientProps {
  isResearcher: boolean;
  books: LibraryItem[];
  papers: LibraryItem[];
  combinedItems: LibraryItem[];
}

const dropAnimationConfig: DropAnimation = {
  duration: 280,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0',
      },
    },
  }),
};

export function LibraryClient({
  isResearcher,
  books,
  papers,
  combinedItems,
}: LibraryClientProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'book' | 'paper'>('book');
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const [bookList, setBookList] = useState<LibraryItem[]>(books);
  const [paperList, setPaperList] = useState<LibraryItem[]>(papers);
  const [combinedList, setCombinedList] = useState<LibraryItem[]>(combinedItems);

  // Keep local state synchronized when server props refresh
  useEffect(() => {
    setBookList(books);
  }, [books]);

  useEffect(() => {
    setPaperList(papers);
  }, [papers]);

  useEffect(() => {
    setCombinedList(combinedItems);
  }, [combinedItems]);

  const showTabs = isResearcher && paperList.length > 0 && bookList.length > 0;
  const itemsToDisplay = showTabs
    ? activeTab === 'book'
      ? bookList
      : paperList
    : combinedList;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over || active.id === over.id) return;

      const oldIndex = itemsToDisplay.findIndex((i) => i.id === active.id);
      const newIndex = itemsToDisplay.findIndex((i) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(itemsToDisplay, oldIndex, newIndex);

      if (showTabs) {
        if (activeTab === 'book') {
          setBookList(reordered);
        } else {
          setPaperList(reordered);
        }
      } else {
        setCombinedList(reordered);
        // Also keep individual lists in sync for consistent switching
        setBookList(reordered.filter((i) => i.type === 'book'));
        setPaperList(reordered.filter((i) => i.type === 'paper'));
      }

      setSaveStatus('saving');
      const res = await saveLibraryOrder(
        reordered.map((item) => ({ id: item.id, type: item.type }))
      );

      if (res.success) {
        setSaveStatus('saved');
        setTimeout(() => {
          setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
        }, 2200);
      } else {
        setSaveStatus('error');
        toast.error('Could not sync your custom shelf order. Please try again.', 'Sync Failed');
      }
    },
    [itemsToDisplay, showTabs, activeTab, toast]
  );

  const handleDragCancel = useCallback(() => {
    setActiveId(null);
  }, []);

  const activeItemIndex = activeId
    ? itemsToDisplay.findIndex((i) => i.id === activeId)
    : -1;
  const activeItem = activeItemIndex >= 0 ? itemsToDisplay[activeItemIndex] : null;

  return (
    <>
      {/* Top Toolbar: Tabs + Compact Jira-Style Rearrange Setup */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 ${
          showTabs ? 'border-b border-[#10175b]/10' : ''
        }`}
      >
        {showTabs ? (
          <div className="flex items-center gap-8 overflow-x-auto whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setActiveTab('book');
                setActiveId(null);
              }}
              className={`relative pb-3 text-[11px] font-bold uppercase tracking-widest transition-all ${
                activeTab === 'book'
                  ? 'text-[#10175b]'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Bookshelf Collection
              {activeTab === 'book' && (
                <motion.div
                  layoutId="libraryActiveTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10175b]"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('paper');
                setActiveId(null);
              }}
              className={`relative pb-3 text-[11px] font-bold uppercase tracking-widest transition-all ${
                activeTab === 'paper'
                  ? 'text-[#10175b]'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Academic Research
              {activeTab === 'paper' && (
                <motion.div
                  layoutId="libraryActiveTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10175b]"
                />
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center">
            <AnimatePresence mode="wait">
              {isReorderMode && (
                <motion.p
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="text-xs font-medium text-slate-500 flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-[#0f766e] animate-pulse" />
                  <span>Drag & drop any cover to organize your shelf across devices</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {itemsToDisplay.length > 1 && (
          <div className={`flex items-center gap-3 self-end sm:self-auto ${showTabs ? 'pb-2.5' : ''}`}>
            {/* Sync / Save indicator */}
            <AnimatePresence mode="wait">
              {saveStatus === 'saving' && (
                <motion.span
                  key="saving"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"
                >
                  <IconLoader size={13} className="animate-spin text-[#10175b]" />
                  <span>Saving...</span>
                </motion.span>
              )}
              {saveStatus === 'saved' && (
                <motion.span
                  key="saved"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f766e]"
                >
                  <IconCheck size={14} strokeWidth={2.5} />
                  <span>Order synced</span>
                </motion.span>
              )}
              {saveStatus === 'error' && (
                <motion.span
                  key="error"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] font-bold text-red-600"
                >
                  Sync failed
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => {
                setIsReorderMode((prev) => !prev);
                setActiveId(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all duration-200 border shadow-xs cursor-pointer active:scale-95 ${
                isReorderMode
                  ? 'bg-[#10175b] text-white border-[#10175b] shadow-md shadow-[#10175b]/20'
                  : 'bg-white text-[#10175b] border-slate-200 hover:border-[#10175b] hover:bg-slate-50'
              }`}
            >
              {isReorderMode ? (
                <>
                  <IconCheck size={14} strokeWidth={2.5} />
                  <span>Done Arranging</span>
                </>
              ) : (
                <>
                  <IconArrowsSort size={14} strokeWidth={2.2} />
                  <span>Rearrange</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Sub-banner for researcher tabs when reorder mode is active */}
      <AnimatePresence>
        {showTabs && isReorderMode && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-2.5 rounded-xl bg-[#10175b]/5 border border-[#10175b]/15 text-xs font-medium text-[#10175b] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0f766e] animate-pulse shrink-0" />
              <span>Drag & drop covers to customize your order — synced automatically across all devices.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sortable 2D Grid */}
      <DndContext
        id="library-sortable-context"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={itemsToDisplay.map((i) => i.id)}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 md:gap-x-10 gap-y-12 md:gap-y-16 min-h-[400px]">
            {itemsToDisplay.map((item, index) => (
              <SortableLibraryCard
                key={item.id}
                item={item}
                index={index}
                isReorderMode={isReorderMode}
              />
            ))}

            {itemsToDisplay.length === 0 && (
              <div className="col-span-full py-40 text-center bg-[#EBECEF] rounded-[40px] border-2 border-dashed border-slate-300 shadow-inner group">
                <div className="max-w-sm mx-auto flex flex-col items-center">
                  <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-slate-300 mb-8 shadow-sm group-hover:scale-110 transition-transform">
                    <IconBooks size={40} />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-[#10175b] mb-4">
                    Archive Empty
                  </h3>
                  <p className="text-slate-500 font-medium leading-relaxed mb-10 italic">
                    &ldquo;The greatest library begins with a single selection. Start your curation today.&rdquo;
                  </p>
                  <AddBookHeaderButton isResearcher={isResearcher} />
                </div>
              </div>
            )}
          </div>
        </SortableContext>

        {/* Cutting-edge floating DragOverlay with spring lift + tilt */}
        <DragOverlay adjustScale={false} dropAnimation={dropAnimationConfig}>
          {activeItem ? (
            <motion.div
              initial={{ scale: 1, rotate: 0 }}
              animate={{ scale: 1.06, rotate: -2 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="pointer-events-none"
            >
              <LibraryCardVisual
                item={activeItem}
                index={activeItemIndex}
                isReorderMode={true}
                isOverlay={true}
              />
            </motion.div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
