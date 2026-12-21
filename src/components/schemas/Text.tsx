/**
 * Text — SCHEMA-015-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Text.php (241 lines)
 * - packages/schemas/resources/css/components/text.css (77 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Plain text: inline text-sm break-words text-gray-600 dark:text-gray-400.
 * - Sizes: xs (text-xs), sm (text-sm default), md (text-base), lg (text-lg).
 * - Weights: thin..black; fonts: sans/serif/mono.
 * - Neutral color emphasizes text-gray-950 dark:text-white; semantic colors use --text/--dark-text.
 * - Badge mode renders primitive Badge (PRIM-003-001), excluded via :not(.fi-badge).
 * - Copyable: cursor-pointer, focus outline-2 outline-offset-2 outline-current.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - JS-content evaluation and copied-feedback tooltip/notification mechanism (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) & Badge (PRIM-003-001) only. Tokens only.
 */

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { Badge } from '../primitives/Badge';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export type TextSize = 'xs' | 'sm' | 'md' | 'lg';
export type TextWeight =
  | 'thin'
  | 'extralight'
  | 'light'
  | 'normal'
  | 'medium'
  | 'semibold'
  | 'bold'
  | 'extrabold'
  | 'black';
export type TextFontFamily = 'sans' | 'serif' | 'mono';

export interface SchemaTextProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Text content (static node or state-derived callback) */
  content?: ReactNode | ((utils: ReturnType<typeof useSchema>['utilities']) => ReactNode);
  /** Render as primitive Badge (PRIM-003-001) */
  badge?: boolean;
  /** Size scale (default 'sm') */
  size?: TextSize;
  /** Font weight utility */
  weight?: TextWeight;
  /** Font family utility */
  fontFamily?: TextFontFamily;
  /** Semantic color or 'neutral' (gray-950/white) */
  color?: FilamentColor | 'neutral';
  icon?: IconName;
  iconPosition?: 'before' | 'after';
  iconSize?: FilamentIconSize;
  /** Copy content to clipboard on click/Enter/Space */
  copyable?: boolean;
  /** Override text copied to clipboard (defaults to stringified content) */
  copyValue?: string;
  /** Optional tooltip text (title attribute) */
  tooltip?: string;
}

export function Text({
  id,
  className = '',
  content,
  badge = false,
  size = 'sm',
  weight,
  fontFamily,
  color,
  icon,
  iconPosition = 'before',
  iconSize,
  copyable = false,
  copyValue,
  tooltip,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
}: SchemaTextProps) {
  const { utilities } = useSchema();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const resolvedContent =
    typeof content === 'function' ? content(utilities) : content;

  const textToCopy =
    copyValue ??
    (typeof resolvedContent === 'string' || typeof resolvedContent === 'number'
      ? String(resolvedContent)
      : '');

  const handleCopy = async () => {
    if (!copyable || !textToCopy) return;
    try {
      await navigator.clipboard?.writeText(textToCopy);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    // TODO-VERIFY: exact Filament copied feedback tooltip/notification mechanism (§13)
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1500);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!copyable) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      void handleCopy();
    }
  };

  if (badge) {
    const badgeColor: FilamentColor =
      color && color !== 'neutral' ? color : 'primary';
    const badgeSize: 'xs' | 'sm' | 'md' =
      size === 'xs' ? 'xs' : size === 'sm' ? 'sm' : 'md';
    return (
      <MaybeSchemaCol
        columnSpan={columnSpan}
        columnSpanFull={columnSpanFull}
        columnStart={columnStart}
        columnOrder={columnOrder}
        maxWidth={maxWidth}
        growable={growable}
        liberatedFromContainerGrid={liberatedFromContainerGrid}
      >
        <span
          id={id}
          title={copied ? 'Copied!' : tooltip}
          className={[copyable ? 'fi-sc-text-copyable' : '', className].filter(Boolean).join(' ') || undefined}
          onClick={copyable ? () => void handleCopy() : undefined}
          onKeyDown={copyable ? handleKeyDown : undefined}
          role={copyable ? 'button' : undefined}
          tabIndex={copyable ? 0 : undefined}
        >
          <Badge
            color={badgeColor}
            size={badgeSize}
            icon={copied ? 'check' : icon}
            iconPosition={iconPosition}
            className="fi-sc-text"
          >
            {resolvedContent}
          </Badge>
        </span>
      </MaybeSchemaCol>
    );
  }

  const isColored = color !== undefined && color !== 'neutral' && color !== 'gray';
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;
  const resolvedIconSize: FilamentIconSize =
    iconSize ?? (size === 'xs' ? 'sm' : 'md');

  const classes = [
    'fi-sc-text',
    `fi-size-${size}`,
    weight ? `fi-font-${weight}` : '',
    fontFamily ? `fi-font-${fontFamily}` : '',
    color === 'neutral' ? 'fi-color-neutral' : '',
    isColored ? 'fi-color' : '',
    copyable ? 'fi-copyable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const displayIcon = copied ? 'check' : icon;
  const iconNode = displayIcon ? (
    <Icon name={displayIcon} size={resolvedIconSize} />
  ) : null;

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <span
        id={id}
        className={classes}
        style={style}
        title={copied ? 'Copied!' : tooltip}
        role={copyable ? 'button' : undefined}
        tabIndex={copyable ? 0 : undefined}
        aria-label={copyable ? `Copy ${textToCopy}` : undefined}
        onClick={copyable ? () => void handleCopy() : undefined}
        onKeyDown={copyable ? handleKeyDown : undefined}
      >
        {iconPosition === 'before' && iconNode}
        <span>{resolvedContent}</span>
        {iconPosition === 'after' && iconNode}
      </span>
    </MaybeSchemaCol>
  );
}
