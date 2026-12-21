/**
 * IconEntry — INFO-003
 *
 * Pinned source:
 * - packages/infolists/src/Components/IconEntry.php
 * - packages/infolists/resources/css/components/icon.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-icon: flex w-full gap-1.5 (6px); listWithLineBreaks -> flex-col.
 * - Default icon color: gray-400 / dark gray-500.
 * - Colored icon: text-(--text) dark:text-(--dark-text).
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact IconSize pixel values sourced from support icon CSS (mapped via Icon PRIM-012-001).
 * - Default boolean icon names/colors (check-circle success / x-circle danger) TODO-VERIFY against IconEntry.php constants.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import type { FilamentColor } from '../primitives/colors';
import { getSemanticColorStyle } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import type { FilamentIconSize } from '../../tokens/icons';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import { isEmptyEntryValue, type BaseEntryProps } from './types';

export type IconEntryValue =
  | boolean
  | string
  | number
  | null
  | undefined
  | readonly (boolean | string | number)[];

export interface IconEntryProps extends BaseEntryProps {
  /** Scalar or array state value */
  value: IconEntryValue;
  /** Enable boolean true/false icon mapping */
  boolean?: boolean;
  /** Icon when boolean value is truthy (TODO-VERIFY exact default glyph) */
  trueIcon?: IconName;
  /** Icon when boolean value is falsy (TODO-VERIFY exact default glyph) */
  falseIcon?: IconName;
  /** Color when boolean value is truthy */
  trueColor?: FilamentColor;
  /** Color when boolean value is falsy */
  falseColor?: FilamentColor;
  /** Custom icon resolver per value */
  iconForValue?: (item: boolean | string | number) => IconName | undefined;
  /** Custom color resolver per value */
  colorForValue?: (item: boolean | string | number) => FilamentColor | undefined;
  /** IconSize enum */
  size?: FilamentIconSize;
  /** Stack icons vertically */
  listWithLineBreaks?: boolean;
  /** Optional link URL wrapping each icon */
  href?: string;
  /** Open link in new tab */
  openUrlInNewTab?: boolean;
}

export function IconEntry({
  value,
  boolean: isBoolean = false,
  trueIcon = 'o-check-circle',
  falseIcon = 'o-x-circle',
  trueColor = 'success',
  falseColor = 'danger',
  iconForValue,
  colorForValue,
  size = 'lg',
  listWithLineBreaks = false,
  href,
  openUrlInNewTab = false,
  placeholder = '—',
  ...shellProps
}: IconEntryProps) {
  const showEmptyPlaceholder = isEmptyEntryValue(value) && !(isBoolean && value === false);
  if (showEmptyPlaceholder) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const items = Array.isArray(value)
    ? value
    : [value as boolean | string | number];

  return (
    <EntryShell {...shellProps}>
      <div
        className={[
          'fi-in-icon',
          listWithLineBreaks ? 'fi-in-icon-line-breaks' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {items.map((item, idx) => {
          let resolvedIcon: IconName | undefined;
          let resolvedColor: FilamentColor | undefined;

          if (iconForValue) {
            resolvedIcon = iconForValue(item);
          } else if (isBoolean) {
            resolvedIcon = item ? trueIcon : falseIcon;
          } else if (typeof item === 'string') {
            resolvedIcon = item;
          }

          if (colorForValue) {
            resolvedColor = colorForValue(item);
          } else if (isBoolean) {
            resolvedColor = item ? trueColor : falseColor;
          }

          if (!resolvedIcon) return null;

          const colorStyle =
            resolvedColor && resolvedColor !== 'gray'
              ? getSemanticColorStyle(resolvedColor, 'text')
              : undefined;

          const iconEl = (
            <span
              className={['fi-in-icon-item', colorStyle ? 'fi-color' : '']
                .filter(Boolean)
                .join(' ')}
              style={colorStyle}
              aria-label={isBoolean ? (item ? 'Yes' : 'No') : String(item)}
            >
              <Icon name={resolvedIcon} size={size} />
            </span>
          );

          if (href) {
            return (
              <a
                key={idx}
                href={href}
                target={openUrlInNewTab ? '_blank' : undefined}
                rel={openUrlInNewTab ? 'noreferrer' : undefined}
                className="fi-in-icon-link"
              >
                {iconEl}
              </a>
            );
          }

          return <span key={idx} className="inline-flex">{iconEl}</span>;
        })}
      </div>
    </EntryShell>
  );
}
