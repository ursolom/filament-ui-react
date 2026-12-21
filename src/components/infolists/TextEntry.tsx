/**
 * TextEntry — INFO-002
 *
 * Pinned source:
 * - packages/infolists/src/Components/TextEntry.php
 * - packages/infolists/resources/css/components/text.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-text (w-full) -> .fi-in-text-item / badge list / bulleted / line breaks / prose.
 * - Sizes: xs=12px, sm=14px, md=16px, lg=18px.
 * - Badge list gap: flex gap-x-1.5 (6px), wrap gap-y-1 (4px).
 * - Numeric: tabular-nums (.fi-numeric).
 * - Limited list message: text-sm gray-500/400 (default limitList = 3).
 * - Copyable focus: ring-2 primary-600 / dark primary-500, rounded-md, cursor-pointer.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only. Zero dangerouslySetInnerHTML.
 */

import { useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import {
  copyEntryText,
  isEmptyEntryValue,
  type BaseEntryProps,
} from './types';

export type TextEntrySize = 'xs' | 'sm' | 'md' | 'lg';
export type TextEntryWeight = 'thin' | 'extralight' | 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
export type TextEntryFontFamily = 'sans' | 'serif' | 'mono';
export type TextEntryValue = string | number | boolean | null | undefined | readonly (string | number | boolean)[];

export interface TextEntryProps extends BaseEntryProps {
  /** Scalar or array text value */
  value: TextEntryValue;
  /** Render each value as a Badge (PRIM-003-001) */
  badge?: boolean;
  /** Render array values as bulleted list (list-disc list-inside) */
  bulleted?: boolean;
  /** Render array values separated by line breaks */
  listWithLineBreaks?: boolean;
  /** Render content with prose typography rules */
  prose?: boolean;
  /** Optional custom formatter (caller / Intl formatters) */
  format?: (item: string | number | boolean) => string;
  /** Text size scale (default 'sm') */
  size?: TextEntrySize;
  /** Font weight */
  weight?: TextEntryWeight;
  /** Font family */
  fontFamily?: TextEntryFontFamily;
  /** Semantic color */
  color?: FilamentColor;
  /** Use tabular-nums */
  numeric?: boolean;
  /** Optional icon name */
  icon?: IconName;
  /** Icon placement relative to text */
  iconPosition?: 'before' | 'after';
  /** Semantic icon color */
  iconColor?: FilamentColor;
  /** Wrap text in link */
  href?: string;
  /** Open link in a new tab */
  openUrlInNewTab?: boolean;
  /** Enable click-to-copy (cursor-pointer + focus-visible ring) */
  copyable?: boolean;
  /** Custom string to copy (defaults to formatted text) */
  copyValue?: string;
  /** Copy feedback text (default 'Copied') */
  copyMessage?: string;
  /** Truncate array lists beyond N items (default 3 when boolean true) */
  limitList?: number | boolean;
  /** Allow expanding/collapsing a limited list */
  expandableLimitedList?: boolean;
  /** Line clamp count via --line-clamp CSS custom property */
  lineClamp?: number;
  /** Optional prefix/suffix inside .fi-in-text-affixed */
  prefix?: ReactNode;
  suffix?: ReactNode;
}

const SIZE_CLASSES: Record<TextEntrySize, string> = {
  xs: 'text-xs leading-4',
  sm: 'text-sm leading-5',
  md: 'text-base leading-6',
  lg: 'text-lg leading-7',
};

const WEIGHT_CLASSES: Record<TextEntryWeight, string> = {
  thin: 'font-thin',
  extralight: 'font-extralight',
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
  black: 'font-black',
};

const FAMILY_CLASSES: Record<TextEntryFontFamily, string> = {
  sans: 'font-sans',
  serif: 'font-serif',
  mono: 'font-mono',
};

function renderSafeProse(source: string): ReactNode[] {
  const blocks = source.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith('### ')) return <h3 key={idx}>{trimmed.slice(4)}</h3>;
    if (trimmed.startsWith('## ')) return <h2 key={idx}>{trimmed.slice(3)}</h2>;
    if (trimmed.startsWith('# ')) return <h1 key={idx}>{trimmed.slice(2)}</h1>;
    if (trimmed.startsWith('> ')) return <blockquote key={idx}>{trimmed.slice(2)}</blockquote>;
    return <p key={idx}>{trimmed}</p>;
  });
}

export function TextEntry({
  value,
  badge = false,
  bulleted = false,
  listWithLineBreaks = false,
  prose = false,
  format,
  size = 'sm',
  weight,
  fontFamily,
  color,
  numeric = false,
  icon,
  iconPosition = 'before',
  iconColor,
  href,
  openUrlInNewTab = false,
  copyable = false,
  copyValue,
  copyMessage = 'Copied',
  limitList,
  expandableLimitedList = false,
  lineClamp,
  prefix,
  suffix,
  placeholder = '—',
  ...shellProps
}: TextEntryProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (isEmptyEntryValue(value)) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const rawItems = Array.isArray(value) ? value : [value as string | number | boolean];
  const formattedItems = rawItems.map((item) => (format ? format(item) : String(item)));

  const resolvedLimit =
    limitList === true ? 3 : typeof limitList === 'number' && limitList > 0 ? limitList : undefined;
  const shouldTruncate = resolvedLimit !== undefined && formattedItems.length > resolvedLimit;
  const visibleItems =
    shouldTruncate && !expanded ? formattedItems.slice(0, resolvedLimit) : formattedItems;
  const hiddenCount = shouldTruncate ? formattedItems.length - resolvedLimit : 0;

  const textStyle = color && color !== 'gray' ? getSemanticColorStyle(color, 'text') : undefined;
  const iconStyle =
    iconColor && iconColor !== 'gray'
      ? getSemanticColorStyle(iconColor, 'text')
      : textStyle;

  const itemTypography = [
    SIZE_CLASSES[size],
    weight ? WEIGHT_CLASSES[weight] : '',
    fontFamily ? FAMILY_CLASSES[fontFamily] : '',
    numeric ? 'fi-numeric' : '',
    color === 'gray' ? 'fi-color-gray' : textStyle ? 'fi-color' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const clampStyle: CSSProperties | undefined = lineClamp
    ? ({ '--line-clamp': String(lineClamp) } as CSSProperties)
    : undefined;

  const handleCopy = async (textToCopy: string) => {
    const ok = await copyEntryText(textToCopy);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const renderSingleItem = (text: string, idx: number): ReactNode => {
    const effectiveCopyText = copyValue ?? text;

    if (badge) {
      const node = (
        <Badge
          key={idx}
          color={color ?? 'primary'}
          size={size === 'lg' ? 'md' : 'sm'}
          icon={icon}
          iconPosition={iconPosition}
        >
          {text}
        </Badge>
      );
      if (copyable) {
        return (
          <button
            key={idx}
            type="button"
            className="fi-copyable inline-flex items-center border-0 bg-transparent p-0"
            onClick={() => handleCopy(effectiveCopyText)}
            title="Click to copy"
          >
            {node}
          </button>
        );
      }
      return node;
    }

    const inner = (
      <>
        {icon && iconPosition === 'before' && (
          <span
            className={['inline-flex shrink-0', iconStyle ? 'fi-color' : ''].filter(Boolean).join(' ')}
            style={iconStyle}
          >
            <Icon name={icon} size={size === 'xs' ? 'xs' : size === 'lg' ? 'md' : 'sm'} />
          </span>
        )}
        <span
          className={lineClamp ? 'fi-in-text-clamp' : undefined}
          style={clampStyle}
        >
          {text}
        </span>
        {icon && iconPosition === 'after' && (
          <span
            className={['inline-flex shrink-0', iconStyle ? 'fi-color' : ''].filter(Boolean).join(' ')}
            style={iconStyle}
          >
            <Icon name={icon} size={size === 'xs' ? 'xs' : size === 'lg' ? 'md' : 'sm'} />
          </span>
        )}
      </>
    );

    if (href) {
      return (
        <a
          key={idx}
          href={href}
          target={openUrlInNewTab ? '_blank' : undefined}
          rel={openUrlInNewTab ? 'noreferrer' : undefined}
          className={[
            'fi-in-text-item cursor-pointer rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500',
            itemTypography,
          ]
            .filter(Boolean)
            .join(' ')}
          style={textStyle}
        >
          {inner}
        </a>
      );
    }

    if (copyable) {
      return (
        <button
          key={idx}
          type="button"
          className={[
            'fi-in-text-item fi-copyable border-0 bg-transparent p-0 text-start',
            itemTypography,
          ]
            .filter(Boolean)
            .join(' ')}
          style={textStyle}
          onClick={() => handleCopy(effectiveCopyText)}
          title="Click to copy"
        >
          {inner}
        </button>
      );
    }

    return (
      <span
        key={idx}
        className={['fi-in-text-item', itemTypography].filter(Boolean).join(' ')}
        style={textStyle}
      >
        {inner}
      </span>
    );
  };

  let body: ReactNode;
  if (prose && !badge && visibleItems.length === 1) {
    body = <div className="fi-in-text-prose">{renderSafeProse(visibleItems[0])}</div>;
  } else if (badge) {
    body = (
      <div className="fi-in-text-badge-list">
        {visibleItems.map((item, idx) => renderSingleItem(item, idx))}
      </div>
    );
  } else if (bulleted) {
    body = (
      <ul className="fi-in-text-bulleted">
        {visibleItems.map((item, idx) => (
          <li key={idx} className={SIZE_CLASSES[size]}>
            {renderSingleItem(item, idx)}
          </li>
        ))}
      </ul>
    );
  } else if (listWithLineBreaks || visibleItems.length > 1) {
    body = (
      <div className="fi-in-text-line-list">
        {visibleItems.map((item, idx) => (
          <div key={idx}>{renderSingleItem(item, idx)}</div>
        ))}
      </div>
    );
  } else {
    body = renderSingleItem(visibleItems[0], 0);
  }

  const content = (
    <div className="fi-in-text">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {prefix || suffix ? (
          <div className="fi-in-text-affixed">
            {prefix && <span className="shrink-0">{prefix}</span>}
            <div className="min-w-0 flex-1">{body}</div>
            {suffix && <span className="shrink-0">{suffix}</span>}
          </div>
        ) : (
          body
        )}
        {copied && (
          <span className="fi-in-copy-feedback" role="status" aria-live="polite">
            <Icon name="check" size="xs" />
            {copyMessage}
          </span>
        )}
      </div>

      {shouldTruncate && (
        expandableLimitedList ? (
          <button
            type="button"
            className="fi-in-text-limit-toggle"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? 'Show less' : `and ${hiddenCount} more`}
          </button>
        ) : (
          <div className="fi-in-text-limit-msg">and {hiddenCount} more</div>
        )
      )}
    </div>
  );

  return <EntryShell {...shellProps}>{content}</EntryShell>;
}
