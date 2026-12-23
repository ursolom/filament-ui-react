/**
 * Toggle — PRIM-028-001
 *
 * Source:
 * - packages/support/resources/views/components/input/toggle.blade.php
 * - packages/support/resources/css/components/toggle.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Accessible <button type="button" role="switch" aria-checked>.
 * - Track 44x24px (w-11 h-6), knob 20x20px (size-5), 20px travel (translate-x-5; RTL -translate-x-5).
 * - Transition 200ms ease-in-out; stacked icon cross-fade 200ms ease-in / 100ms ease-out.
 * - Semantic colors via getSemanticColorStyle(color, 'toggle') so both track (--bg/--dark-bg)
 *   and white-knob onIcon (--text/--dark-text) remain visible.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';

export interface ToggleProps {
  /** Controlled switch state */
  checked: boolean;
  /** Change handler called with next boolean state */
  onChange: (checked: boolean) => void;
  /** Semantic track/icon color when on (default 'primary') */
  onColor?: FilamentColor;
  /** Semantic track color when off (default 'gray') */
  offColor?: FilamentColor;
  /** Heroicon name or alias rendered inside the knob when on */
  onIcon?: IconName;
  /** Heroicon name or alias rendered inside the knob when off */
  offIcon?: IconName;
  /** Disables interaction */
  disabled?: boolean;
  /** Accessible switch label */
  ariaLabel?: string;
  /** Id of the element labelling the switch (alternative to ariaLabel) */
  ariaLabelledBy?: string;
  /** Optional id for pairing with a <label htmlFor> */
  id?: string;
  /** Form field name (button name attribute) */
  name?: string;
  /** Autofocus the switch on mount */
  autoFocus?: boolean;
  /** Id of helper/error text describing the switch */
  ariaDescribedBy?: string;
  /** Marks the switch invalid (aria-invalid) for form error wiring */
  ariaInvalid?: boolean;
  /** Optional additional className */
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  onColor = 'primary',
  offColor = 'gray',
  onIcon,
  offIcon,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
  id,
  name,
  autoFocus = false,
  ariaDescribedBy,
  ariaInvalid,
  className = '',
}: ToggleProps) {
  const activeColor = checked ? onColor : offColor;
  const hasColorClass = activeColor !== 'gray';
  const colorStyle = getSemanticColorStyle(activeColor, 'toggle');

  const classes = [
    'fi-toggle',
    checked ? 'fi-toggle-on' : 'fi-toggle-off',
    hasColorClass ? 'fi-color' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid || undefined}
      name={name}
      autoFocus={autoFocus}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={classes}
      style={colorStyle}
    >
      <span aria-hidden="true" className="fi-toggle-knob">
        {offIcon && (
          <span className="fi-toggle-icon-off">
            <Icon name={offIcon} size="xs" />
          </span>
        )}
        {onIcon && (
          <span className="fi-toggle-icon-on">
            <Icon name={onIcon} size="xs" />
          </span>
        )}
      </span>
    </button>
  );
}
