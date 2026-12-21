/**
 * Avatar — PRIM-002-001
 *
 * Source:
 * - packages/support/resources/views/components/avatar.blade.php
 * - packages/support/resources/css/components/avatar.css
 *
 * Pure <img> wrapper with fixed square sizes (sm 24px, md 32px default, lg 40px)
 * and circular (default) or rounded-md crop. No built-in initials fallback per spec §4 & §10.
 */

import type { ImgHTMLAttributes } from 'react';

export type AvatarSize = 'sm' | 'md' | 'lg' | (string & {});

export interface AvatarProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt?: string;
  circular?: boolean;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({
  src,
  alt = '',
  circular = true,
  size = 'md',
  className = '',
  ...rest
}: AvatarProps) {
  const sizeClass =
    size === 'sm' || size === 'md' || size === 'lg' ? `fi-size-${size}` : size;
  const circularClass = circular ? 'fi-circular' : '';

  return (
    <img
      src={src}
      alt={alt}
      className={`fi-avatar ${circularClass} ${sizeClass} ${className}`.trim()}
      {...rest}
    />
  );
}
