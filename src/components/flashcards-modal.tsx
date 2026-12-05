'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCreative } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-creative';
import {
  IconX,
  IconVolume,
  IconRotate,
  IconCheck,
  IconRefresh,
  IconArrowLeft,
} from '@tabler/icons-react';
import { selectBestVoice } from '@/lib/audio';

export interface FlashcardItem {
  id?: string;
  originalText: string;
  translatedText: string;
  language?: string;
  pageNumber?: number | null;
}

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  words: FlashcardItem[];
  title?: string;
  preferredLanguage?: string;
}

/**
 * Editorial archival study-card modal for vocabulary recall,
 * using Swiper EffectCreative for physical paper page-turning transitions.
 */
export default function FlashcardsModal({
  isOpen,
  onClose,
  words,
  title = 'Vocabulary Practice',
  preferredLanguage = 'Tamil',
}: FlashcardsModalProps) {
  const [deck, setDeck] = useState<FlashcardItem[]>([]);
  const [deckSessionKey, setDeckSessionKey] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedSlideIndex, setFlippedSlideIndex] = useState<number | null>(null);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isAnimatingTurn, setIsAnimatingTurn] = useState(false);

  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [reviewIds, setReviewIds] = useState<Set<string>>(new Set());

  const [definitionCache, setDefinitionCache] = useState<
    Record<string, { definition: string; example?: string }>
  >({});

  const swiperRef = useRef<SwiperInstance | null>(null);

  const getWordKey = (item: FlashcardItem) =>
    item.id || item.originalText.trim().toLowerCase();

  // Lock background scroll while modal is open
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

  // Reset/initialize deck when modal opens
  useEffect(() => {
    if (!isOpen || words.length === 0) return;

    const timer = setTimeout(() => {
      setDeck([...words]);
      setDeckSessionKey((k) => k + 1);
      setCurrentIndex(0);
      setFlippedSlideIndex(null);
      setIsShuffled(false);
      setIsAnimatingTurn(false);
      setMasteredIds(new Set());
      setReviewIds(new Set());
    }, 0);

    return () => clearTimeout(timer);
  }, [isOpen, words]);

  const totalCards = deck.length;
  const isFinished = totalCards > 0 && currentIndex >= totalCards;
  const currentCard = !isFinished ? deck[currentIndex] : undefined;

  const speakText = useCallback((textToSpeak: string, langCode: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = selectBestVoice(voices, langCode);

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.lang = langCode;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }, []);

  // Fetch English dictionary definition when the active card is flipped
  useEffect(() => {
    if (!currentCard || flippedSlideIndex !== currentIndex) return;

    const wordKey = currentCard.originalText.trim().toLowerCase();
    const isSingleWord = !wordKey.includes(' ');

    if (!isSingleWord || definitionCache[wordKey]) return;

    let cancelled = false;

    fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(wordKey)}`,
      { signal: AbortSignal.timeout(3000) }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].meanings)) {
          const firstDef = data[0].meanings[0]?.definitions?.[0];
          if (firstDef?.definition) {
            setDefinitionCache((prev) => ({
              ...prev,
              [wordKey]: {
                definition: firstDef.definition,
                example: firstDef.example,
              },
            }));
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [currentCard, currentIndex, flippedSlideIndex, definitionCache]);

  const handleToggleShuffle = () => {
    if (isShuffled) {
      setDeck([...words]);
      setIsShuffled(false);
    } else {
      const shuffled = [...deck].sort(() => Math.random() - 0.5);
      setDeck(shuffled);
      setIsShuffled(true);
    }
    setDeckSessionKey((k) => k + 1);
    setCurrentIndex(0);
    setFlippedSlideIndex(null);
    setIsAnimatingTurn(false);
  };

  const handleRateCard = useCallback(
    (mastered: boolean) => {
      if (!currentCard || isAnimatingTurn) return;

      const key = getWordKey(currentCard);

      if (mastered) {
        setMasteredIds((prev) => new Set(prev).add(key));
        setReviewIds((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      } else {
        setReviewIds((prev) => new Set(prev).add(key));
        setMasteredIds((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }

      if (swiperRef.current) {
        setIsAnimatingTurn(true);
        swiperRef.current.slideNext(850);
      } else {
        setFlippedSlideIndex(null);
        setCurrentIndex((prev) => Math.min(totalCards, prev + 1));
      }
    },
    [currentCard, isAnimatingTurn, totalCards]
  );

  const handlePracticeMissedOnly = () => {
    const missedCards = words.filter((w) => reviewIds.has(getWordKey(w)));
    if (missedCards.length > 0) {
      setDeck(missedCards);
      setDeckSessionKey((k) => k + 1);
      setCurrentIndex(0);
      setFlippedSlideIndex(null);
      setIsAnimatingTurn(false);
    }
  };

  const handleRestartFullDeck = () => {
    setDeck([...words]);
    setDeckSessionKey((k) => k + 1);
    setCurrentIndex(0);
    setFlippedSlideIndex(null);
    setIsShuffled(false);
    setIsAnimatingTurn(false);
    setMasteredIds(new Set());
    setReviewIds(new Set());
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (isFinished) return;

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlippedSlideIndex((prev) => (prev === currentIndex ? null : currentIndex));
      } else if (e.key === 'ArrowLeft' || e.key === '1') {
        e.preventDefault();
        handleRateCard(false);
      } else if (e.key === 'ArrowRight' || e.key === '2') {
        e.preventDefault();
        handleRateCard(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFinished, currentIndex, handleRateCard, onClose]);

  if (!isOpen) return null;

  const progressPercent =
    totalCards > 0 ? (Math.min(currentIndex + 1, totalCards) / totalCards) * 100 : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="w-full max-w-xl bg-[#F4F5F6] rounded-[24px] sm:rounded-[28px] shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col my-auto"
        >
          {/* Editorial Header */}
          <div className="px-5 py-4 sm:px-7 sm:py-5 border-b border-slate-200/80 bg-[#F4F5F6] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-mono font-bold uppercase tracking-[0.22em] text-[#10175b]/45 mb-0.5">
                Study Deck &bull; {totalCards} {totalCards === 1 ? 'Entry' : 'Entries'}
              </p>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#10175b] truncate">
                {title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isFinished && totalCards > 1 && (
                <button
                  type="button"
                  onClick={handleToggleShuffle}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 border cursor-pointer active:scale-95 ${
                    isShuffled
                      ? 'bg-[#10175b] text-white border-[#10175b]'
                      : 'bg-white text-[#10175b] border-slate-200 hover:border-[#10175b]'
                  }`}
                  title="Shuffle deck"
                >
                  <IconRefresh
                    size={13}
                    className={isShuffled ? 'rotate-180 transition-transform duration-300' : ''}
                  />
                  <span>{isShuffled ? 'Shuffled' : 'Shuffle'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-[#10175b] hover:border-slate-300 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                aria-label="Close flashcards"
              >
                <IconX size={16} strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Hairline Ink Progress Rule */}
          {!isFinished && totalCards > 0 && (
            <div className="w-full bg-slate-200/70 h-[3px] relative overflow-hidden">
              <motion.div
                className="bg-[#10175b] h-full"
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              />
            </div>
          )}

          {/* Modal Body */}
          <div className="p-4 sm:p-7 flex-1 flex flex-col justify-center items-center overflow-hidden">
            {totalCards === 0 ? (
              <div className="py-14 px-4 text-center space-y-4">
                <p className="text-slate-500 font-serif italic text-base max-w-sm mx-auto">
                  &ldquo;No vocabulary entries saved yet. Highlight and save words while reading to build your study deck.&rdquo;
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-[#10175b] text-white text-xs font-bold shadow-sm hover:bg-[#1a2066] cursor-pointer"
                >
                  Return to Reading
                </button>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center space-y-4 sm:space-y-5">
                {/* Ledger Status Row (hidden once final summary sheet appears) */}
                {!isFinished && (
                  <div className="w-full flex items-center justify-between text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 px-0.5">
                    <span className="text-[#10175b] uppercase tracking-wider">
                      Card {String(currentIndex + 1).padStart(2, '0')} /{' '}
                      {String(totalCards).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-3.5">
                      <span className="text-[#0f766e]">{masteredIds.size} Mastered</span>
                      <span className="text-slate-300">/</span>
                      <span className="text-slate-500">{reviewIds.size} Review</span>
                    </div>
                  </div>
                )}

                {/* Swiper Physical Page-Turn Deck */}
                <div className="w-full">
                  <Swiper
                    key={deckSessionKey}
                    modules={[EffectCreative]}
                    effect="creative"
                    speed={850}
                    allowTouchMove={false}
                    watchSlidesProgress={true}
                    creativeEffect={{
                      perspective: true,
                      limitProgress: 2,
                      shadowPerProgress: true,
                      prev: {
                        shadow: true,
                        origin: 'left top',
                        translate: ['-28%', '-10%', 140],
                        rotate: [12, -92, -14],
                        opacity: 0,
                      },
                      next: {
                        shadow: true,
                        translate: [6, 10, -45],
                        rotate: [0, 0, 1.5],
                        scale: 0.96,
                        opacity: 0.9,
                      },
                    }}
                    onSwiper={(swiper) => {
                      swiperRef.current = swiper;
                    }}
                    onSlideChange={(swiper) => {
                      setCurrentIndex(swiper.activeIndex);
                    }}
                    onSlideChangeTransitionEnd={() => {
                      setFlippedSlideIndex(null);
                      setIsAnimatingTurn(false);
                    }}
                    className="!overflow-visible w-full h-[315px] sm:h-[345px]"
                  >
                    {deck.map((card, idx) => {
                      const isCardFlipped = flippedSlideIndex === idx;
                      const cardLang = card.language || preferredLanguage;
                      const cardDef = definitionCache[card.originalText.trim().toLowerCase()];

                      return (
                        <SwiperSlide
                          key={`${card.id || card.originalText}-${idx}`}
                          className="!h-full !bg-transparent rounded-r-2xl rounded-l-md"
                        >
                          <div
                            className="w-full h-full [perspective:1200px] cursor-pointer"
                            onClick={() => {
                              if (idx !== currentIndex || isAnimatingTurn) return;
                              setFlippedSlideIndex((prev) => (prev === idx ? null : idx));
                            }}
                          >
                            <motion.div
                              initial={false}
                              animate={{ rotateY: isCardFlipped ? 180 : 0 }}
                              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                              className="relative w-full h-full [transform-style:preserve-3d]"
                            >
                              {/* Front Face: Cream Index Card Stock */}
                              <div
                                className="absolute inset-0 [backface-visibility:hidden] bg-[#FDFCF7] border border-slate-200/90 border-l-[6px] border-l-[#10175b] rounded-r-2xl rounded-l-md p-5 sm:p-8 flex flex-col justify-between shadow-md"
                                style={{ transform: 'translateZ(1px)' }}
                              >
                                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
                                  <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#10175b]/50">
                                    English Entry
                                  </span>
                                  {typeof card.pageNumber === 'number' && card.pageNumber > 0 && (
                                    <span className="text-[10px] font-mono font-bold text-[#10175b]/70 uppercase tracking-wider">
                                      Page {card.pageNumber}
                                    </span>
                                  )}
                                </div>

                                <div className="my-auto text-center space-y-4 py-3 px-1">
                                  <h4 className="text-2xl sm:text-4xl font-serif font-bold text-[#10175b] tracking-tight leading-tight break-words">
                                    {card.originalText}
                                  </h4>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      speakText(card.originalText, 'en-US');
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[11px] text-[#10175b] font-bold bg-white border border-slate-200 hover:border-[#10175b] px-3 py-1.5 rounded-full transition-colors active:scale-95 cursor-pointer shadow-2xs"
                                    title="Listen to English pronunciation"
                                  >
                                    <IconVolume size={14} />
                                    <span>Pronounce</span>
                                  </button>
                                </div>

                                <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-200/60 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
                                  <IconRotate size={12} />
                                  <span>Tap card to flip</span>
                                </div>
                              </div>

                              {/* Back Face: Translation & Dictionary Meaning */}
                              <div
                                className="absolute inset-0 [backface-visibility:hidden] bg-white border border-slate-200/90 border-l-[6px] border-l-[#0f766e] rounded-r-2xl rounded-l-md p-5 sm:p-8 flex flex-col justify-between shadow-md overflow-hidden"
                                style={{ transform: 'rotateY(180deg) translateZ(1px)' }}
                              >
                                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 shrink-0">
                                  <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#0f766e]">
                                    {cardLang} Translation
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const targetLangCode =
                                        cardLang === 'Tamil' ? 'ta-IN' : 'si-LK';
                                      speakText(card.translatedText, targetLangCode);
                                    }}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0f766e] bg-[#0f766e]/8 hover:bg-[#0f766e]/15 px-2.5 py-1 rounded-full transition-colors active:scale-95 cursor-pointer"
                                    title="Listen to translation"
                                  >
                                    <IconVolume size={13} />
                                    <span>Listen</span>
                                  </button>
                                </div>

                                <div className="my-auto text-center py-3 space-y-3 overflow-y-auto max-h-[195px] sm:max-h-[220px] px-1">
                                  <h4 className="text-xl sm:text-3xl font-serif font-bold text-[#10175b] tracking-tight leading-snug break-words">
                                    {card.translatedText}
                                  </h4>

                                  {cardDef && (
                                    <div className="text-left bg-[#F4F5F6] border border-slate-200/80 rounded-xl p-3 space-y-1">
                                      <span className="text-[9px] font-mono uppercase font-bold tracking-[0.18em] text-[#10175b]/45 block">
                                        Context Meaning
                                      </span>
                                      <p className="text-xs sm:text-[13px] font-serif text-slate-700 leading-snug">
                                        {cardDef.definition}
                                      </p>
                                      {cardDef.example && (
                                        <p className="text-[11px] font-serif italic text-slate-500 pt-0.5">
                                          &ldquo;{cardDef.example}&rdquo;
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-200/60 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 shrink-0">
                                  <IconRotate size={12} />
                                  <span>Tap to flip back</span>
                                </div>
                              </div>
                            </motion.div>
                          </div>
                        </SwiperSlide>
                      );
                    })}

                    {/* Final Archival Session Summary Sheet */}
                    <SwiperSlide
                      key="session-summary"
                      className="!h-full !bg-transparent rounded-r-2xl rounded-l-md"
                    >
                      <div className="w-full h-full bg-[#FDFCF7] border border-slate-200/90 border-l-[6px] border-l-[#10175b] rounded-r-2xl rounded-l-md p-5 sm:p-7 shadow-md flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#10175b]/45 mb-0.5">
                              Session Record
                            </p>
                            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#10175b]">
                              Deck Reviewed
                            </h3>
                          </div>
                          <span className="border-2 border-red-600/65 text-red-600/80 text-[9px] font-mono font-black uppercase px-2.5 py-0.5 -rotate-6 rounded-sm select-none">
                            Complete
                          </span>
                        </div>

                        <div className="grid grid-cols-2 border-y border-slate-200/90 divide-x divide-slate-200/90 py-3.5 my-auto">
                          <div className="pr-4">
                            <p className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-[#0f766e]">
                              Mastered
                            </p>
                            <p className="text-3xl font-serif font-bold text-[#10175b] mt-1">
                              {masteredIds.size}
                            </p>
                          </div>
                          <div className="pl-5">
                            <p className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500">
                              Needs Review
                            </p>
                            <p className="text-3xl font-serif font-bold text-[#10175b] mt-1">
                              {reviewIds.size}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {reviewIds.size > 0 && (
                            <button
                              type="button"
                              onClick={handlePracticeMissedOnly}
                              className="w-full py-2.5 px-4 rounded-xl bg-[#0f766e] hover:bg-[#0d625b] text-white font-bold text-xs sm:text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <IconRotate size={15} />
                              <span>Review Remaining ({reviewIds.size})</span>
                            </button>
                          )}

                          <div className="flex gap-2.5">
                            <button
                              type="button"
                              onClick={handleRestartFullDeck}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-white border border-slate-200 hover:border-[#10175b] text-[#10175b] font-bold text-xs sm:text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <IconRefresh size={15} />
                              <span>Practice All</span>
                            </button>

                            <button
                              type="button"
                              onClick={onClose}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-[#10175b] hover:bg-[#1a2066] text-white font-bold text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  </Swiper>
                </div>

                {/* Review Actions (Visible while cards remain) */}
                {!isFinished && (
                  <>
                    <div className="w-full flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        disabled={isAnimatingTurn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRateCard(false);
                        }}
                        className="flex-1 py-3 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-[#10175b] text-slate-700 hover:text-[#10175b] font-bold text-xs sm:text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <IconArrowLeft size={15} className="text-slate-500" />
                        <span>Still Learning</span>
                      </button>

                      <button
                        type="button"
                        disabled={isAnimatingTurn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRateCard(true);
                        }}
                        className="flex-1 py-3 px-4 rounded-xl bg-[#10175b] hover:bg-[#1a2066] text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#10175b]/15 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <span>Mastered</span>
                        <IconCheck size={16} className="text-emerald-400" strokeWidth={2.75} />
                      </button>
                    </div>

                    <div className="hidden sm:flex items-center gap-4 text-[10px] text-slate-400 font-mono">
                      <span>[Space] Flip</span>
                      <span>[&larr;] Still Learning</span>
                      <span>[&rarr;] Mastered</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
