/**
 * ImageEntry — INFO-004
 *
 * Pinned source:
 * - packages/infolists/src/Components/ImageEntry.php
 * - packages/infolists/resources/css/components/image.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-image: flex items-center gap-1.5; imgs object-cover object-center max-w-none.
 * - Circular: rounded-full.
 * - Ring: white / dark gray-900, widths 0-8.
 * - Stacked mode: negative overlap + ring; overflow '+N' remaining text.
 *
 * - Default height: stacked 2.5rem, otherwise 8rem; default width null
 *   (auto) unless circular/square, where width = height
 *   (ImageEntry.php:610-611).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useState, type CSSProperties } from 'react';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import { isEmptyEntryValue, type BaseEntryProps } from './types';

export type ImageEntryRing = 0 | 1 | 2 | 3 | 4 | 6 | 8;
export type ImageEntryOverlap = 1 | 2 | 3 | 4;

export interface ImageEntryProps extends BaseEntryProps {
  /** Single image URL or array of URLs */
  src: string | readonly string[] | null | undefined;
  /** Accessible alt text (or resolver per image) */
  alt?: string | ((src: string, index: number) => string);
  /** Render circular avatar style (rounded-full) */
  circular?: boolean;
  /** Render square corners (rounded-none) */
  square?: boolean;
  /** Square width & height; number = px (spec: width/height/size int|string) */
  size?: string | number;
  /** Explicit width; number = px, string = CSS length (e.g. '2.5rem') */
  width?: string | number;
  /** Explicit height; number = px, string = CSS length (e.g. '2.5rem') */
  height?: string | number;
  /** Stack images with negative overlap */
  stacked?: boolean;
  /** Overlap step in stacked mode (default 2) */
  overlap?: ImageEntryOverlap;
  /** Ring width around images (0-8) */
  ring?: ImageEntryRing;
  /** Limit visible images in array mode (default 3) */
  limit?: number;
  /** Show '+N' remaining text chip when truncated (default true) */
  limitedRemainingText?: boolean;
  /** Fallback URL when image fails or src is missing */
  defaultImageUrl?: string;
}

const RING_CLASSES: Record<ImageEntryRing, string> = {
  0: 'fi-in-image-ring-0',
  1: 'fi-in-image-ring-1',
  2: 'fi-in-image-ring-2',
  3: 'fi-in-image-ring-3',
  4: 'fi-in-image-ring-4',
  6: 'fi-in-image-ring-6',
  8: 'fi-in-image-ring-8',
};

const OVERLAP_CLASSES: Record<ImageEntryOverlap, string> = {
  1: 'fi-in-image-overlap-1',
  2: 'fi-in-image-overlap-2',
  3: 'fi-in-image-overlap-3',
  4: 'fi-in-image-overlap-4',
};

export function ImageEntry({
  src,
  alt = '',
  circular = false,
  square = false,
  size,
  width,
  height,
  stacked = false,
  overlap = 2,
  ring,
  limit = 3,
  limitedRemainingText = true,
  defaultImageUrl,
  placeholder = '—',
  ...shellProps
}: ImageEntryProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const rawList = Array.isArray(src)
    ? src.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
    : typeof src === 'string' && src.trim().length > 0
      ? [src]
      : [];

  const resolvedList =
    rawList.length > 0 ? rawList : defaultImageUrl ? [defaultImageUrl] : [];

  if (isEmptyEntryValue(resolvedList)) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const visibleUrls = limit > 0 ? resolvedList.slice(0, limit) : resolvedList;
  const remainingCount = limit > 0 ? Math.max(0, resolvedList.length - limit) : 0;

  const effectiveRing: ImageEntryRing = ring ?? (stacked ? 2 : 0);
  const toCssLength = (v: string | number | undefined) =>
    v === undefined ? undefined : typeof v === 'number' ? `${v}px` : v;
  // ImageEntry.php:610-611 — height defaults stacked ? 2.5rem : 8rem;
  // width defaults to height only when circular/square, else null (auto).
  const resolvedHeight =
    toCssLength(height) ?? toCssLength(size) ?? (stacked ? '2.5rem' : '8rem');
  const resolvedWidth =
    toCssLength(width) ??
    toCssLength(size) ??
    (circular || square ? resolvedHeight : undefined);

  const imgStyle: CSSProperties = {
    ...(resolvedWidth ? { width: resolvedWidth } : {}),
    height: resolvedHeight,
  };

  return (
    <EntryShell {...shellProps}>
      <div
        className={[
          'fi-in-image',
          stacked ? `fi-in-image-stacked ${OVERLAP_CLASSES[overlap]}` : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {visibleUrls.map((url, idx) => {
          const isFailed = failedUrls[url];
          const displaySrc = isFailed && defaultImageUrl ? defaultImageUrl : url;
          const defaultAlsoFailed = displaySrc === defaultImageUrl && failedUrls[displaySrc];
          const imgAlt = typeof alt === 'function' ? alt(url, idx) : alt;

          if ((isFailed && !defaultImageUrl) || defaultAlsoFailed) {
            return (
              <span
                key={`${url}-${idx}`}
                className={[
                  'fi-in-image-remaining',
                  circular ? 'fi-in-image-circular' : square ? 'fi-in-image-square' : 'rounded-lg',
                  RING_CLASSES[effectiveRing],
                ]
                  .filter(Boolean)
                  .join(' ')}
                // Failed image: imgStyle may have no width (auto for
                // non-square entries), which collapses the placeholder
                // to a tall narrow strip. Fall back to the height so
                // it keeps the image's footprint.
                style={{ ...imgStyle, width: resolvedWidth ?? resolvedHeight }}
              >
                —
              </span>
            );
          }

          return (
            <img
              key={`${url}-${idx}`}
              src={displaySrc}
              alt={imgAlt}
              style={imgStyle}
              onError={() =>
                setFailedUrls((prev) => (prev[displaySrc] ? prev : { ...prev, [displaySrc]: true }))
              }
              className={[
                'fi-in-image-img',
                circular ? 'fi-in-image-circular' : square ? 'fi-in-image-square' : 'rounded-lg',
                RING_CLASSES[effectiveRing],
              ]
                .filter(Boolean)
                .join(' ')}
            />
          );
        })}

        {limitedRemainingText && remainingCount > 0 && (
          <span
            className={[
              'fi-in-image-remaining',
              stacked ? RING_CLASSES[effectiveRing] : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            +{remainingCount}
          </span>
        )}
      </div>
    </EntryShell>
  );
}
