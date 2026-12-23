/**
 * Phase 2 — UI Primitives, Complete Inventory (Batches 1–4 of 4 · 28 Primitives)
 *
 * Batch 1:
 * - Icon               (PRIM-012-001)
 * - Button             (PRIM-005-001)
 * - IconButton         (PRIM-013-001)
 * - Badge              (PRIM-003-001)
 * - Avatar             (PRIM-002-001)
 * - Link               (PRIM-020-001)
 * - ButtonGroup        (PRIM-006-001)
 *
 * Batch 2:
 * - Input              (PRIM-014-001)
 * - InputWrapper       (PRIM-019-001)
 * - InputCheckbox      (PRIM-015-001)
 * - InputRadio         (PRIM-017-001)
 * - Toggle             (PRIM-028-001)
 * - InputSelect        (PRIM-018-001)
 * - InputOneTimeCode   (PRIM-016-001)
 *
 * Batch 3:
 * - Actions            (PRIM-001-001)
 * - Breadcrumbs        (PRIM-004-001)
 * - Card               (PRIM-008-001) — alias of contained Section
 * - Dropdown           (PRIM-009-001) (+ DropdownHeader, DropdownList, DropdownListItem)
 * - Modal              (PRIM-024-001) (+ ModalHeading, ModalDescription)
 * - Pagination         (PRIM-025-001) (+ PaginationItem)
 * - Tabs               (PRIM-027-001) (+ TabsItem)
 *
 * Batch 4:
 * - Callout            (PRIM-007-001)
 * - EmptyState         (PRIM-010-001)
 * - Fieldset           (PRIM-011-001)
 * - LoadingIndicator   (PRIM-021-001)
 * - LoadingPlaceholder (PRIM-022-001)
 * - LoadingSection     (PRIM-023-001)
 * - Section            (PRIM-026-001) (+ SectionHeading, SectionDescription)
 */

export {
  Actions,
  type ActionsAlignment,
  type ActionsProps,
} from './Actions';
export { Avatar, type AvatarProps, type AvatarSize } from './Avatar';
export { Badge, type BadgeProps, type BadgeSize } from './Badge';
export {
  Breadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbsProps,
} from './Breadcrumbs';
export {
  Button,
  type ButtonBreakpoint,
  type ButtonProps,
  type ButtonSize,
} from './Button';
export { ButtonGroup, type ButtonGroupProps } from './ButtonGroup';
export { Callout, type CalloutProps } from './Callout';
export { Card, type CardProps } from './Card';
export { FILAMENT_COLORS, type FilamentColor } from './colors';
export {
  Dropdown,
  DropdownHeader,
  DropdownList,
  DropdownListItem,
  type DropdownHeaderProps,
  type DropdownListItemProps,
  type DropdownListProps,
  type DropdownPlacement,
  type DropdownProps,
  type DropdownWidth,
} from './Dropdown';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export {
  FloatingPortal,
  computeFloatingPosition,
  isInsideFloatingPortal,
  type FloatingPlacement,
  type FloatingPortalProps,
} from './FloatingPortal';
export { Fieldset, type FieldsetProps } from './Fieldset';
export { Icon, registerIcons, type HeroiconComponent, type IconComponent, type IconName, type IconProps } from './Icon';
export {
  IconButton,
  type IconButtonProps,
  type IconButtonSize,
} from './IconButton';
export { Input, type InputAlignment, type InputProps } from './Input';
export { InputCheckbox, type InputCheckboxProps } from './InputCheckbox';
export {
  InputOneTimeCode,
  type InputOneTimeCodeProps,
} from './InputOneTimeCode';
export { InputRadio, type InputRadioProps } from './InputRadio';
export { InputSelect, type InputSelectProps } from './InputSelect';
export { InputWrapper, type InputWrapperProps } from './InputWrapper';
export {
  Link,
  type LinkProps,
  type LinkSize,
  type LinkWeight,
} from './Link';
export {
  LoadingIndicator,
  type LoadingIndicatorProps,
} from './LoadingIndicator';
export {
  LoadingPlaceholder,
  type LoadingPlaceholderProps,
} from './LoadingPlaceholder';
export {
  LoadingSection,
  type GridColumnSpan,
  type GridColumnStart,
  type LoadingSectionProps,
} from './LoadingSection';
export {
  Modal,
  ModalDescription,
  ModalHeading,
  type ModalAlignment,
  type ModalDescriptionProps,
  type ModalFooterAlignment,
  type ModalHeadingProps,
  type ModalProps,
  type ModalWidth,
} from './Modal';
export {
  Pagination,
  PaginationItem,
  type PaginationItemProps,
  type PaginationProps,
} from './Pagination';
export {
  Section,
  SectionDescription,
  SectionHeading,
  type SectionDescriptionProps,
  type SectionHeadingProps,
  type SectionProps,
} from './Section';
export {
  Tabs,
  TabsItem,
  type TabsItemProps,
  type TabsProps,
} from './Tabs';
export { Toggle, type ToggleProps } from './Toggle';
