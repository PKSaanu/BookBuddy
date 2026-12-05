'use client';

import { useId, useState } from 'react';
import { motion } from 'framer-motion';

export const HALF_STAR_LABELS: Record<number, string> = {
  0.5: 'Rough start',
  1: 'Not for me',
  1.5: 'Below average',
  2: 'Fair read',
  2.5: 'Mixed feelings',
  3: 'Good read',
  3.5: 'Very good',
  4: 'Loved it',
  4.5: 'Exceptional',
  5: 'Masterpiece',
};

export function formatStarRating(rating: number): string {
  return Number.isInteger(rating) ? String(rating) : rating.toFixed(1);
}

export function getRatingLabel(rating: number | null | undefined): string {
  if (!rating || rating <= 0) return 'Optional';
  const snapped = Math.round(rating * 2) / 2;
  return HALF_STAR_LABELS[snapped] ?? `${formatStarRating(snapped)} stars`;
}

const STAR_PATH =
  'M12 2.4l2.82 5.71 6.3.92-4.56 4.44 1.08 6.28L12 16.78l-5.64 2.97 1.08-6.28-4.56-4.44 6.3-.92L12 2.4z';

interface StarGlyphProps {
  fill: 'empty' | 'half' | 'full';
  sizePx: number;
  glow?: boolean;
}

function StarGlyph({ fill, sizePx, glow = false }: StarGlyphProps) {
  const uid = useId();
  const gradId = `star-gold-${uid}`;
  const sheenId = `star-sheen-${uid}`;
  const clipId = `star-half-${uid}`;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={
        glow && fill !== 'empty'
          ? 'drop-shadow-[0_2px_6px_rgba(245,158,11,0.38)]'
          : undefined
      }
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="2.4" x2="12" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={sheenId} x1="6" y1="3" x2="18" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
      </defs>

      {/* Base empty star */}
      <path
        d={STAR_PATH}
        fill="#F1F5F9"
        stroke="#CBD5E1"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />

      {/* Full or razor-sharp 50% clipped fill */}
      {fill !== 'empty' && (
        <g clipPath={fill === 'half' ? `url(#${clipId})` : undefined}>
          <path
            d={STAR_PATH}
            fill={`url(#${gradId})`}
            stroke="#D97706"
            strokeWidth={1.15}
            strokeLinejoin="round"
          />
          <path d={STAR_PATH} fill={`url(#${sheenId})`} />
        </g>
      )}
    </svg>
  );
}

type StarRatingSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CONFIG: Record<
  StarRatingSize,
  { iconPx: number; buttonClass: string; gapClass: string }
> = {
  xs: { iconPx: 13, buttonClass: '', gapClass: 'gap-0.5' },
  sm: { iconPx: 18, buttonClass: 'w-8 h-8 rounded-lg', gapClass: 'gap-1' },
  md: { iconPx: 20, buttonClass: 'w-8 h-8 sm:w-9 sm:h-9 rounded-xl', gapClass: 'gap-1 sm:gap-1.5' },
  lg: { iconPx: 26, buttonClass: 'w-11 h-11 sm:w-12 sm:h-12 rounded-xl', gapClass: 'gap-1.5 sm:gap-2.5' },
};

interface StarRatingProps {
  value: number | null | undefined;
  onChange?: (nextRating: number | null) => void;
  readonly?: boolean;
  disabled?: boolean;
  size?: StarRatingSize;
  allowClear?: boolean;
  className?: string;
}

/**
 * Shared 5-star rating display & interactive half-star selector using
 * custom gold-gradient SVG paths and Framer Motion spring animations.
 */
export function StarRating({
  value,
  onChange,
  readonly = false,
  disabled = false,
  size = 'md',
  allowClear = true,
  className = '',
}: StarRatingProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  const currentValue = value ?? 0;
  const displayValue = !readonly && hoveredValue !== null ? hoveredValue : currentValue;
  const cfg = SIZE_CONFIG[size];

  const getFillState = (starIndex: number): 'empty' | 'half' | 'full' => {
    if (displayValue >= starIndex) return 'full';
    if (displayValue >= starIndex - 0.5) return 'half';
    return 'empty';
  };

  if (readonly) {
    return (
      <div
        className={`inline-flex items-center ${cfg.gapClass} ${className}`}
        aria-label={`Rated ${formatStarRating(currentValue)} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <StarGlyph key={star} fill={getFillState(star)} sizePx={cfg.iconPx} />
        ))}
      </div>
    );
  }

  const computeHalfOrFull = (
    starIndex: number,
    clientX: number,
    rect: DOMRect
  ): number => {
    // Keyboard activation reports clientX === 0: step between full and half cleanly
    if (clientX === 0) {
      return currentValue === starIndex ? starIndex - 0.5 : starIndex;
    }
    const isLeftHalf = clientX - rect.left < rect.width / 2;
    return isLeftHalf ? starIndex - 0.5 : starIndex;
  };

  return (
    <div
      className={`inline-flex items-center ${cfg.gapClass} ${className}`}
      onMouseLeave={() => setHoveredValue(null)}
      role="group"
      aria-label="Star rating selector"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fillState = getFillState(star);
        const isLit = fillState !== 'empty';

        return (
          <motion.button
            key={star}
            type="button"
            disabled={disabled}
            whileTap={{ scale: 0.86 }}
            animate={{ scale: isLit ? 1 : 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            aria-label={`Rate ${star - 0.5} or ${star} out of 5 stars`}
            onMouseMove={(e) => {
              if (disabled) return;
              const next = computeHalfOrFull(
                star,
                e.clientX,
                e.currentTarget.getBoundingClientRect()
              );
              setHoveredValue(next);
            }}
            onClick={(e) => {
              if (disabled || !onChange) return;
              const picked = computeHalfOrFull(
                star,
                e.clientX,
                e.currentTarget.getBoundingClientRect()
              );
              if (allowClear && currentValue === picked) {
                onChange(null);
              } else {
                onChange(picked);
              }
            }}
            className={`relative flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none ${cfg.buttonClass} ${
              isLit
                ? 'bg-amber-50/90 border border-amber-200/90 shadow-2xs'
                : 'bg-slate-50/80 border border-slate-200/80 hover:border-amber-200/70'
            }`}
          >
            {isLit && (
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-amber-300/20 blur-[4px] pointer-events-none"
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <StarGlyph fill={fillState} sizePx={cfg.iconPx} glow={true} />
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
