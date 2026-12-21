/**
 * Phase 2 — Component Gallery (/gallery)
 *
 * Role 3 — Component Engineer
 * Validates all 28 Phase 2 primitives (Batches 1–4 of 4) in all documented variants,
 * sizes, colors, states, both themes (Demo Blue/Albert Sans & Production Amber/Inter),
 * light/dark modes, and RTL.
 *
 * Batch 1 of 4:
 * - Icon               (PRIM-012-001)
 * - Button             (PRIM-005-001)
 * - IconButton         (PRIM-013-001)
 * - Badge              (PRIM-003-001)
 * - Avatar             (PRIM-002-001)
 * - Link               (PRIM-020-001)
 * - ButtonGroup        (PRIM-006-001)
 *
 * Batch 2 of 4:
 * - Input              (PRIM-014-001)
 * - InputWrapper       (PRIM-019-001)
 * - InputCheckbox      (PRIM-015-001)
 * - InputRadio         (PRIM-017-001)
 * - Toggle             (PRIM-028-001)
 * - InputSelect        (PRIM-018-001)
 * - InputOneTimeCode   (PRIM-016-001)
 *
 * Batch 3 of 4:
 * - Dropdown           (PRIM-009-001)
 * - Modal              (PRIM-024-001)
 * - Tabs               (PRIM-027-001)
 * - Pagination         (PRIM-025-001)
 * - Breadcrumbs        (PRIM-004-001)
 * - Actions            (PRIM-001-001)
 * - Card               (PRIM-008-001)
 *
 * Batch 4 of 4:
 * - Callout            (PRIM-007-001)
 * - EmptyState         (PRIM-010-001)
 * - Fieldset           (PRIM-011-001)
 * - LoadingIndicator   (PRIM-021-001)
 * - LoadingPlaceholder (PRIM-022-001)
 * - LoadingSection     (PRIM-023-001)
 * - Section            (PRIM-026-001)
 *
 * Zero hard-coded hex/px outside token files; zero forms/tables/layout shell/screens yet.
 */

import { useEffect, useState } from 'react';
import {
  Actions,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Callout,
  Card,
  Dropdown,
  DropdownHeader,
  DropdownList,
  DropdownListItem,
  EmptyState,
  Fieldset,
  FILAMENT_COLORS,
  Icon,
  IconButton,
  Input,
  InputCheckbox,
  InputOneTimeCode,
  InputRadio,
  InputSelect,
  InputWrapper,
  Link,
  LoadingIndicator,
  LoadingPlaceholder,
  LoadingSection,
  Modal,
  Pagination,
  Section,
  Tabs,
  TabsItem,
  Toggle,
} from '../components/primitives';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

// Local data-URI portrait swatch so Avatar demos work offline with zero external requests
// and test non-square object-cover/object-center cropping.
const SAMPLE_AVATAR_SQUARE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="oklch(0.623 0.214 259.815)"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13.255 10.745-24 24-24s24 10.745 24 24" fill="white" opacity="0.9"/></svg>'
  );

const SAMPLE_AVATAR_WIDE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80"><rect width="160" height="80" fill="oklch(0.627 0.194 149.214)"/><circle cx="80" cy="30" r="14" fill="white" opacity="0.9"/><path d="M56 72c0-13.255 10.745-24 24-24s24 10.745 24 24" fill="white" opacity="0.9"/></svg>'
  );

export function ComponentsGalleryPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' ? readStoredThemeMode() : 'system'
  );
  const [direction, setDirection] = useState<TextDirection>('ltr');
  const [selectedSegment, setSelectedSegment] = useState<'day' | 'week' | 'month'>('week');
  const [badgeItems, setBadgeItems] = useState<string[]>([
    'Design',
    'Frontend',
    'Filament 5.x',
  ]);
  const [isPressed, setIsPressed] = useState(false);

  // Batch 2 interactive states
  const [textValue, setTextValue] = useState('');
  const [domainValue, setDomainValue] = useState('filamentphp');
  const [priceValue, setPriceValue] = useState('149.00');
  const [actionInputValue, setActionInputValue] = useState('sk_live_example');
  const [showSecret, setShowSecret] = useState(false);
  const [wrapperLoading, setWrapperLoading] = useState(true);
  const [dateValue, setDateValue] = useState('2026-04-20');
  const [timeValue, setTimeValue] = useState('09:30');
  const [rangeValue, setRangeValue] = useState('65');

  const [checkUnchecked, setCheckUnchecked] = useState(false);
  const [checkChecked, setCheckChecked] = useState(true);
  const [checkIndeterminateState, setCheckIndeterminateState] = useState<
    'unchecked' | 'indeterminate' | 'checked'
  >('indeterminate');

  const [radioPlan, setRadioPlan] = useState('pro');
  const [invalidRadioPlan, setInvalidRadioPlan] = useState('starter');

  const [toggleDefault, setToggleDefault] = useState(false);
  const [toggleIcons, setToggleIcons] = useState(true);
  const [toggleSuccess, setToggleSuccess] = useState(true);
  const [toggleDanger, setToggleDanger] = useState(true);
  const [toggleWarning, setToggleWarning] = useState(true);

  const [selectRole, setSelectRole] = useState('editor');
  const [selectCurrency, setSelectCurrency] = useState('usd');
  const [otpSix, setOtpSix] = useState('42');
  const [otpFour, setOtpFour] = useState('');

  // Batch 3 interactive states
  const [lastDropdownAction, setLastDropdownAction] = useState('None yet');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'archived'>('active');
  const [modalDefaultOpen, setModalDefaultOpen] = useState(false);
  const [modalAlertOpen, setModalAlertOpen] = useState(false);
  const [modalSlideEndOpen, setModalSlideEndOpen] = useState(false);
  const [modalSlideStartOpen, setModalSlideStartOpen] = useState(false);
  const [modalStickyOpen, setModalStickyOpen] = useState(false);
  const [modalStackBaseOpen, setModalStackBaseOpen] = useState(false);
  const [modalStackTopOpen, setModalStackTopOpen] = useState(false);

  const [floatingTab, setFloatingTab] = useState<'overview' | 'orders' | 'notes'>('overview');
  const [containedTab, setContainedTab] = useState<'details' | 'shipping' | 'history'>('details');
  const [verticalTab, setVerticalTab] = useState<'general' | 'billing' | 'security'>('general');

  const [pageFull, setPageFull] = useState(5);
  const [perPage, setPerPage] = useState(25);
  const [pageSimple, setPageSimple] = useState(1);
  const [pageCompact, setPageCompact] = useState(2);

  // Batch 4 interactive states
  const [calloutDismissed, setCalloutDismissed] = useState(false);

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    applyThemeMode(themeMode, true);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(direction);
  }, [direction]);

  return (
    <div className="min-h-dvh bg-fi-body text-fi-text">
      <header className="border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 2 · Complete (28/28)
              </Badge>
              <Link
                href="/gallery/tokens"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/tokens');
                }}
              >
                View /gallery/tokens
              </Link>
              <Link
                href="/gallery/schemas"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/schemas');
                }}
              >
                View /gallery/schemas
              </Link>
              <Link
                href="/gallery/forms"
                color="primary"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/forms');
                }}
              >
                View /gallery/forms
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Component Gallery — Primitives
            </h1>
            <p className="text-sm text-fi-muted">
              All 28 primitives verified in documented variants, sizes, colors,
              states, both themes, light/dark, and RTL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonGroup>
              <Button
                color={themeVariant === 'demo' ? 'primary' : 'gray'}
                outlined={themeVariant !== 'demo'}
                size="sm"
                pressed={themeVariant === 'demo'}
                onClick={() => setThemeVariant('demo')}
              >
                Demo (Blue)
              </Button>
              <Button
                color={themeVariant === 'production' ? 'primary' : 'gray'}
                outlined={themeVariant !== 'production'}
                size="sm"
                pressed={themeVariant === 'production'}
                onClick={() => setThemeVariant('production')}
              >
                Prod (Amber)
              </Button>
            </ButtonGroup>

            <div
              className="inline-flex items-center gap-x-1 rounded-lg bg-fi-body p-1 ring-1 ring-fi-ring-surface"
              role="group"
              aria-label="Color mode"
            >
              {(
                [
                  { mode: 'light', icon: 'o-sun', label: 'Light mode' },
                  { mode: 'dark', icon: 'o-moon', label: 'Dark mode' },
                  {
                    mode: 'system',
                    icon: 'o-computer-desktop',
                    label: 'System color mode',
                  },
                ] as const
              ).map(({ mode, icon, label }) => (
                <button
                  key={mode}
                  type="button"
                  aria-label={label}
                  aria-pressed={themeMode === mode}
                  title={label}
                  onClick={() => setThemeMode(mode)}
                  className={`rounded-md p-2 transition-colors duration-75 ${
                    themeMode === mode
                      ? 'bg-fi-hover text-primary-500 dark:bg-white/5 dark:text-primary-400'
                      : 'text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400'
                  }`}
                >
                  <Icon name={icon} size="md" />
                </button>
              ))}
            </div>

            <Button
              color="gray"
              size="sm"
              onClick={() =>
                setDirection((prev) => (prev === 'ltr' ? 'rtl' : 'ltr'))
              }
            >
              dir=&quot;{direction}&quot;
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-y-8 px-4 py-8 md:px-6 lg:px-8">
        {/* 1. Icon — PRIM-012-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Icon — <span className="font-mono text-sm">PRIM-012-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              6 sizes (xs–2xl), outlined vs solid size-variant mapping (micro
              xs/sm, mini md, solid lg+), currentColor inheritance, alias lookup.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="flex flex-wrap items-end gap-6">
              {(['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).map((size) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2 text-fi-text">
                    <Icon name="o-bolt" size={size} />
                    <Icon
                      name="shopping-bag"
                      size={size}
                      className="text-primary-600 dark:text-primary-400"
                    />
                  </div>
                  <span className="font-mono text-xs text-fi-muted">{size}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-fi-border pt-4 text-sm text-fi-muted">
              <span className="font-medium text-fi-text">Alias examples:</span>
              <span className="inline-flex items-center gap-1.5">
                <Icon alias="panels::global-search.field" size="sm" />
                <span className="font-mono text-xs">
                  panels::global-search.field
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon alias="panels::pages.dashboard.navigation-item" size="sm" />
                <span className="font-mono text-xs">
                  panels::pages.dashboard.navigation-item
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* 2. Button — PRIM-005-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Button — <span className="font-mono text-sm">PRIM-005-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Solid &amp; outlined, 6 semantic colors, sizes xs–xl, icon
              before/after, badge top-end, loading, processing (focus retained),
              pressed, disabled, link tag, labeledFrom responsive collapse.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Solid colors
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {FILAMENT_COLORS.map((c) => (
                  <Button key={c} color={c} icon="check">
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Outlined colors
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {FILAMENT_COLORS.map((c) => (
                  <Button key={c} color={c} outlined icon="check">
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Sizes (xs / sm / md / lg / xl)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
                  <Button key={size} size={size} icon="plus">
                    Size {size}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                States, icons, badge, polymorphism, responsive labeledFrom
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Button icon="arrow-right" iconPosition="after">
                  Trailing icon
                </Button>
                <Button color="gray" badge="3" badgeColor="danger">
                  With badge
                </Button>
                <Button icon="check" loading>
                  Loading
                </Button>
                <Button processing>Processing</Button>
                <Button disabled>Disabled</Button>
                <Button
                  color="gray"
                  pressed={isPressed}
                  onClick={() => setIsPressed((p) => !p)}
                >
                  {isPressed ? 'Pressed' : 'Toggle pressed'}
                </Button>
                <Button
                  tag="a"
                  href="#gallery-button-link"
                  outlined
                  color="primary"
                  onClick={(e) => e.preventDefault()}
                >
                  Anchor tag
                </Button>
                <Button icon="funnel" labeledFrom="md" color="gray">
                  Filters (labeled md+)
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. IconButton — PRIM-013-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              IconButton —{' '}
              <span className="font-mono text-sm">PRIM-013-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Sizes xs–xl (28–44px hit area with optical negative margins),
              semantic colors, badge at top-1, loading, disabled.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div>
              <p className="mb-3 text-xs font-medium text-fi-muted">
                Sizes (xs / sm / md / lg / xl)
              </p>
              <div className="flex flex-wrap items-center gap-6">
                {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
                  <div key={size} className="flex flex-col items-center gap-3">
                    <IconButton
                      icon="pencil-square"
                      label={`Edit (${size})`}
                      size={size}
                      tooltip={`Edit (${size})`}
                    />
                    <span className="font-mono text-xs text-fi-muted">
                      {size}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-medium text-fi-muted">
                Colors &amp; states
              </p>
              <div className="flex flex-wrap items-center gap-6">
                {FILAMENT_COLORS.map((c) => (
                  <IconButton
                    key={c}
                    icon="bell"
                    color={c}
                    label={`${c} icon button`}
                    tooltip={`${c}`}
                  />
                ))}
                <IconButton
                  icon="bell"
                  label="Notifications"
                  badge={
                    <Badge color="danger" size="xs">
                      4
                    </Badge>
                  }
                />
                <IconButton icon="arrow-path" label="Refreshing" loading />
                <IconButton icon="trash" color="danger" label="Delete" disabled />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Badge — PRIM-003-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Badge — <span className="font-mono text-sm">PRIM-003-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Semantic colors, xs/sm/md sizes, icon before/after, loading swap,
              disabled, link/button tags, removable delete button.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">Colors</p>
              <div className="flex flex-wrap items-center gap-2">
                {FILAMENT_COLORS.map((c) => (
                  <Badge key={c} color={c} icon="check">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Sizes &amp; states
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge size="xs" color="danger">
                  9
                </Badge>
                <Badge size="sm" color="info">
                  Small
                </Badge>
                <Badge size="md" color="success" icon="check" iconPosition="after">
                  Trailing
                </Badge>
                <Badge color="warning" icon="clock" loading>
                  Syncing
                </Badge>
                <Badge color="gray" disabled>
                  Disabled
                </Badge>
                <Badge
                  tag="a"
                  href="#badge-link"
                  color="primary"
                  onClick={(e) => e.preventDefault()}
                >
                  Link badge
                </Badge>
                <Badge tag="button" color="info">
                  Button badge
                </Badge>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Removable badges (click × to remove)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {badgeItems.map((item) => (
                  <Badge
                    key={item}
                    color="primary"
                    onDelete={() =>
                      setBadgeItems((prev) => prev.filter((x) => x !== item))
                    }
                    deleteLabel={`Remove ${item}`}
                  >
                    {item}
                  </Badge>
                ))}
                {badgeItems.length === 0 && (
                  <Button
                    size="xs"
                    color="gray"
                    onClick={() =>
                      setBadgeItems(['Design', 'Frontend', 'Filament 5.x'])
                    }
                  >
                    Restore tags
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Avatar — PRIM-002-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Avatar — <span className="font-mono text-sm">PRIM-002-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              sm (24px), md (32px default), lg (40px); circular (default) and
              rounded-md square; center-crop on non-square image.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-8 p-6">
            {(['sm', 'md', 'lg'] as const).map((size) => (
              <div key={size} className="flex items-center gap-3">
                <Avatar src={SAMPLE_AVATAR_SQUARE} alt={`${size} circular`} size={size} />
                <Avatar
                  src={SAMPLE_AVATAR_SQUARE}
                  alt={`${size} square`}
                  size={size}
                  circular={false}
                />
                <span className="font-mono text-xs text-fi-muted">{size}</span>
              </div>
            ))}
            <div className="flex items-center gap-3">
              <Avatar src={SAMPLE_AVATAR_WIDE} alt="Non-square crop test" size="lg" />
              <span className="text-xs text-fi-muted">
                Wide 2:1 source (object-cover center crop)
              </span>
            </div>
          </div>
        </section>

        {/* 6. Link — PRIM-020-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Link — <span className="font-mono text-sm">PRIM-020-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Underline on hover/focus only, currentColor focus outline, sizes
              xs–xl (text caps at sm), weights, colors, icon, badge, loading,
              disabled.
            </p>
          </div>
          <div className="flex flex-col gap-y-5 p-6">
            <div className="flex flex-wrap items-center gap-5">
              {FILAMENT_COLORS.map((c) => (
                <Link
                  key={c}
                  href={`#link-${c}`}
                  color={c}
                  onClick={(e) => e.preventDefault()}
                >
                  {c} link
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
                <Link
                  key={size}
                  href={`#link-${size}`}
                  size={size}
                  onClick={(e) => e.preventDefault()}
                >
                  Size {size}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="#link-icon"
                icon="arrow-right"
                iconPosition="after"
                onClick={(e) => e.preventDefault()}
              >
                View orders
              </Link>
              <Link
                href="#link-badge"
                badge={
                  <Badge color="danger" size="xs">
                    2
                  </Badge>
                }
                onClick={(e) => e.preventDefault()}
              >
                Alerts
              </Link>
              <Link href="#link-loading" icon="arrow-path" loading>
                Loading
              </Link>
              <Link href="#link-disabled" disabled>
                Disabled
              </Link>
              <Link tag="button" weight="bold" color="info">
                Bold button link
              </Link>
            </div>
            <p className="text-sm text-fi-muted">
              In-paragraph baseline test:{' '}
              <Link href="#inline" onClick={(e) => e.preventDefault()}>
                read specification
              </Link>{' '}
              inside running body copy.
            </p>
          </div>
        </section>

        {/* 7. ButtonGroup — PRIM-006-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              ButtonGroup —{' '}
              <span className="font-mono text-sm">PRIM-006-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Equal-width segmented control, outer 8px radius, square inner
              corners, hairline dividers (RTL mirrored).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 p-6">
            <ButtonGroup>
              {(['day', 'week', 'month'] as const).map((period) => (
                <Button
                  key={period}
                  color={selectedSegment === period ? 'primary' : 'gray'}
                  pressed={selectedSegment === period}
                  onClick={() => setSelectedSegment(period)}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Button>
              ))}
            </ButtonGroup>

            <ButtonGroup>
              <Button color="gray" outlined>
                Left
              </Button>
              <Button color="gray" outlined>
                Middle (wider label)
              </Button>
              <Button color="gray" outlined>
                Right
              </Button>
            </ButtonGroup>
          </div>
        </section>

        {/* Batch 2 Header */}
        <div className="border-t border-fi-border pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="info" size="sm">
              Batch 2 of 4
            </Badge>
            <span className="text-sm font-medium text-fi-muted">
              Input, InputWrapper, InputCheckbox, InputRadio, Toggle,
              InputSelect, InputOneTimeCode
            </span>
          </div>
        </div>

        {/* 8. Input & InputWrapper — PRIM-014-001 & PRIM-019-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Input &amp; InputWrapper —{' '}
              <span className="font-mono text-sm">
                PRIM-014-001 / PRIM-019-001
              </span>
            </h2>
            <p className="text-sm text-fi-muted">
              Default typing, placeholder, divided &amp; inline affixes, colored
              icons, affix actions (focus ring suppressed on action focus),
              loading spinner swap, invalid + focus, disabled, alignments, and
              date/time/range types.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Default (click &amp; type)
              </span>
              <InputWrapper>
                <Input
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder="Enter customer name..."
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Divided prefix &amp; suffix (click label to focus input)
              </span>
              <InputWrapper prefix="https://" suffix=".com">
                <Input
                  value={domainValue}
                  onChange={(e) => setDomainValue(e.target.value)}
                  placeholder="domain"
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Inline prefix &amp; suffix with end alignment
              </span>
              <InputWrapper
                prefix="$"
                suffix="USD"
                inlinePrefix
                inlineSuffix
              >
                <Input
                  value={priceValue}
                  onChange={(e) => setPriceValue(e.target.value)}
                  inlinePrefix
                  inlineSuffix
                  align="end"
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Prefix/suffix icons &amp; semantic color
              </span>
              <InputWrapper
                prefixIcon="o-envelope"
                prefixIconColor="info"
                suffixIcon="check-circle"
                suffixIconColor="success"
                inlinePrefix
                inlineSuffix
              >
                <Input
                  type="email"
                  defaultValue="admin@filamentphp.com"
                  inlinePrefix
                  inlineSuffix
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Affix actions (focusing button suppresses wrapper ring)
              </span>
              <InputWrapper
                prefixIcon="o-key"
                inlinePrefix
                suffixActions={
                  <IconButton
                    icon={showSecret ? 'o-eye-slash' : 'o-eye'}
                    label={showSecret ? 'Hide secret' : 'Show secret'}
                    size="sm"
                    onClick={() => setShowSecret((s) => !s)}
                  />
                }
              >
                <Input
                  type={showSecret ? 'text' : 'password'}
                  value={actionInputValue}
                  onChange={(e) => setActionInputValue(e.target.value)}
                  inlinePrefix
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-fi-muted">
                  Loading state (swaps affix icons for prefix spinner)
                </span>
                <Button
                  size="xs"
                  color="gray"
                  onClick={() => setWrapperLoading((v) => !v)}
                >
                  {wrapperLoading ? 'Stop loading' : 'Start loading'}
                </Button>
              </div>
              <InputWrapper
                prefixIcon="o-magnifying-glass"
                suffixIcon="o-sparkles"
                inlinePrefix
                inlineSuffix
                loading={wrapperLoading}
              >
                <Input
                  defaultValue="Searching orders..."
                  inlinePrefix
                  inlineSuffix
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Invalid (focus keeps danger ring)
              </span>
              <InputWrapper valid={false} suffixIcon="exclamation-circle" suffixIconColor="danger">
                <Input
                  defaultValue="not-an-email"
                  aria-invalid="true"
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Disabled
              </span>
              <InputWrapper disabled prefixIcon="o-lock-closed" inlinePrefix>
                <Input
                  defaultValue="Read-only value"
                  disabled
                  inlinePrefix
                />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Center alignment
              </span>
              <InputWrapper>
                <Input defaultValue="CENTERED" align="center" />
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Date, Time &amp; Range ({rangeValue}%)
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputWrapper>
                  <Input
                    type="date"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                  />
                </InputWrapper>
                <InputWrapper>
                  <Input
                    type="time"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                  />
                </InputWrapper>
              </div>
              <InputWrapper>
                <Input
                  type="range"
                  min={0}
                  max={100}
                  value={rangeValue}
                  onChange={(e) => setRangeValue(e.target.value)}
                  aria-label="Volume"
                />
              </InputWrapper>
            </div>
          </div>
        </section>

        {/* 9. InputCheckbox — PRIM-015-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              InputCheckbox —{' '}
              <span className="font-mono text-sm">PRIM-015-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              16×16px, rounded 4px, ref-synced indeterminate dash, 50% opacity
              checked focus ring, invalid danger swap, disabled states.
            </p>
          </div>
          <div className="flex flex-col gap-y-5 p-6">
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-fi-text">
                <InputCheckbox
                  checked={checkUnchecked}
                  onChange={(e) => setCheckUnchecked(e.target.checked)}
                />
                <span>Unchecked ({checkUnchecked ? 'on' : 'off'})</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-fi-text">
                <InputCheckbox
                  checked={checkChecked}
                  onChange={(e) => setCheckChecked(e.target.checked)}
                />
                <span>Checked ({checkChecked ? 'on' : 'off'})</span>
              </label>

              <div className="inline-flex items-center gap-2 text-sm text-fi-text">
                <InputCheckbox
                  checked={checkIndeterminateState === 'checked'}
                  indeterminate={checkIndeterminateState === 'indeterminate'}
                  onChange={() =>
                    setCheckIndeterminateState((prev) =>
                      prev === 'unchecked'
                        ? 'indeterminate'
                        : prev === 'indeterminate'
                          ? 'checked'
                          : 'unchecked'
                    )
                  }
                  aria-label="Tri-state checkbox"
                />
                <span>Tri-state: {checkIndeterminateState}</span>
                <Button
                  size="xs"
                  color="gray"
                  onClick={() =>
                    setCheckIndeterminateState((prev) =>
                      prev === 'unchecked'
                        ? 'indeterminate'
                        : prev === 'indeterminate'
                          ? 'checked'
                          : 'unchecked'
                    )
                  }
                >
                  Cycle
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-fi-border pt-4">
              <label className="inline-flex items-center gap-2 text-sm text-fi-text">
                <InputCheckbox valid={false} defaultChecked={false} />
                <span>Invalid</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-text">
                <InputCheckbox valid={false} checked readOnly />
                <span>Invalid checked</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-text">
                <InputCheckbox valid={false} indeterminate readOnly />
                <span>Invalid indeterminate</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                <InputCheckbox disabled />
                <span>Disabled unchecked</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                <InputCheckbox disabled checked readOnly />
                <span>Disabled checked</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                <InputCheckbox disabled indeterminate readOnly />
                <span>Disabled indeterminate</span>
              </label>
            </div>
          </div>
        </section>

        {/* 10. InputRadio — PRIM-017-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              InputRadio —{' '}
              <span className="font-mono text-sm">PRIM-017-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              16×16px, circular with SVG dot, 50% opacity checked focus ring,
              invalid danger swap, disabled (no pointer-events-none per spec).
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-10 p-6">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-xs font-medium text-fi-muted">
                Interactive group (selected: {radioPlan})
              </legend>
              {(['starter', 'pro', 'enterprise'] as const).map((plan) => (
                <label
                  key={plan}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm text-fi-text"
                >
                  <InputRadio
                    name="gallery-plan"
                    value={plan}
                    checked={radioPlan === plan}
                    onChange={() => setRadioPlan(plan)}
                  />
                  <span className="capitalize">{plan}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-xs font-medium text-fi-muted">
                Invalid group
              </legend>
              {(['starter', 'pro'] as const).map((plan) => (
                <label
                  key={plan}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm text-fi-text"
                >
                  <InputRadio
                    name="gallery-invalid-plan"
                    value={plan}
                    valid={false}
                    checked={invalidRadioPlan === plan}
                    onChange={() => setInvalidRadioPlan(plan)}
                  />
                  <span className="capitalize">{plan}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-xs font-medium text-fi-muted">
                Disabled states
              </legend>
              <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                <InputRadio name="gallery-disabled" value="a" disabled />
                <span>Disabled unchecked</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                <InputRadio
                  name="gallery-disabled"
                  value="b"
                  disabled
                  checked
                  readOnly
                />
                <span>Disabled checked</span>
              </label>
            </fieldset>
          </div>
        </section>

        {/* 11. Toggle — PRIM-028-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Toggle — <span className="font-mono text-sm">PRIM-028-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              role=&quot;switch&quot;, 44×24px track, 20px knob travel (RTL
              mirrored), 200ms ease-in-out, stacked icon cross-fade, semantic
              onColor/offColor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-8 p-6">
            <div className="flex items-center gap-3">
              <Toggle
                checked={toggleDefault}
                onChange={setToggleDefault}
                ariaLabel="Default toggle"
              />
              <span className="text-sm text-fi-text">
                Default ({toggleDefault ? 'on' : 'off'})
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={toggleIcons}
                onChange={setToggleIcons}
                onIcon="check"
                offIcon="x-mark"
                ariaLabel="Toggle with icons"
              />
              <span className="text-sm text-fi-text">
                Icons ({toggleIcons ? 'on' : 'off'})
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={toggleSuccess}
                onChange={setToggleSuccess}
                onColor="success"
                onIcon="check"
                offIcon="x-mark"
                ariaLabel="Success toggle"
              />
              <span className="text-sm text-fi-text">Success</span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={toggleDanger}
                onChange={setToggleDanger}
                onColor="danger"
                offColor="warning"
                onIcon="check"
                offIcon="x-mark"
                ariaLabel="Danger / warning toggle"
              />
              <span className="text-sm text-fi-text">Danger / Warning</span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={toggleWarning}
                onChange={setToggleWarning}
                onColor="warning"
                ariaLabel="Warning toggle"
              />
              <span className="text-sm text-fi-text">Warning</span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={false}
                onChange={() => {}}
                disabled
                ariaLabel="Disabled off toggle"
              />
              <span className="text-sm text-fi-muted">Disabled off</span>
            </div>

            <div className="flex items-center gap-3">
              <Toggle
                checked={true}
                onChange={() => {}}
                disabled
                onIcon="check"
                ariaLabel="Disabled on toggle"
              />
              <span className="text-sm text-fi-muted">Disabled on</span>
            </div>
          </div>
        </section>

        {/* 12. InputSelect — PRIM-018-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              InputSelect —{' '}
              <span className="font-mono text-sm">PRIM-018-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Native &lt;select&gt; layer inside InputWrapper with optgroup,
              inline prefix, RTL-mirrored chevron SVG, invalid, and disabled
              states. (Rich searchable select is Phase 3 FORM-003-001.)
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                With optgroup (selected: {selectRole})
              </span>
              <InputWrapper>
                <InputSelect
                  value={selectRole}
                  onChange={(e) => setSelectRole(e.target.value)}
                >
                  <optgroup label="Editorial">
                    <option value="writer">Writer</option>
                    <option value="editor">Editor</option>
                  </optgroup>
                  <optgroup label="Operations">
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </optgroup>
                </InputSelect>
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                With inline prefix ({selectCurrency.toUpperCase()})
              </span>
              <InputWrapper prefix="Currency" inlinePrefix>
                <InputSelect
                  inlinePrefix
                  value={selectCurrency}
                  onChange={(e) => setSelectCurrency(e.target.value)}
                >
                  <option value="usd">USD — US Dollar</option>
                  <option value="eur">EUR — Euro</option>
                  <option value="gbp">GBP — British Pound</option>
                </InputSelect>
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Invalid
              </span>
              <InputWrapper valid={false}>
                <InputSelect defaultValue="">
                  <option value="" disabled>
                    Choose a status...
                  </option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </InputSelect>
              </InputWrapper>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fi-muted">
                Disabled
              </span>
              <InputWrapper disabled>
                <InputSelect disabled defaultValue="locked">
                  <option value="locked">Locked option</option>
                </InputSelect>
              </InputWrapper>
            </div>
          </div>
        </section>

        {/* 13. InputOneTimeCode — PRIM-016-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              InputOneTimeCode —{' '}
              <span className="font-mono text-sm">PRIM-016-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              role=&quot;group&quot;, hidden aggregate input, 44×40px mono digit
              boxes, auto-advance, Backspace retreat, ArrowLeft/ArrowRight,
              full-code paste distribution, digits-only filter.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <InputOneTimeCode
                value={otpSix}
                onChange={setOtpSix}
                length={6}
                name="otp-six"
                ariaLabel="Six-digit verification code"
              />
              <div className="flex items-center gap-3">
                <span className="text-sm text-fi-muted">
                  Bound value:{' '}
                  <span className="font-mono font-medium text-fi-text">
                    {otpSix || '(empty)'}
                  </span>
                </span>
                <Button size="xs" color="gray" onClick={() => setOtpSix('')}>
                  Clear
                </Button>
              </div>
              <span className="text-xs text-fi-muted">
                Try pasting &quot;904812&quot; or &quot;ab-90-48-12&quot;.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-8 border-t border-fi-border pt-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-fi-muted">
                  4-digit variant (value: {otpFour || '(empty)'})
                </span>
                <InputOneTimeCode
                  value={otpFour}
                  onChange={setOtpFour}
                  length={4}
                  ariaLabel="Four-digit PIN"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-fi-muted">
                  Disabled
                </span>
                <InputOneTimeCode
                  value="123456"
                  onChange={() => {}}
                  disabled
                  ariaLabel="Disabled verification code"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Batch 3 Header */}
        <div className="border-t border-fi-border pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="info" size="sm">
              Batch 3 of 4
            </Badge>
            <span className="text-sm font-medium text-fi-muted">
              Dropdown, Modal, Tabs, Pagination, Breadcrumbs, Actions, Card
            </span>
          </div>
        </div>

        {/* 14. Dropdown — PRIM-009-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Dropdown —{' '}
              <span className="font-mono text-sm">PRIM-009-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Portal-anchored floating menu (224px default max-width, 8px
              offset, viewport flip, Escape &amp; outside-click close),
              DropdownHeader, DropdownList, DropdownListItem variants.
            </p>
          </div>
          <div className="flex flex-col gap-y-5 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Dropdown
                trigger={
                  <Button color="gray" icon="chevron-down" iconPosition="after">
                    Actions menu
                  </Button>
                }
              >
                <DropdownHeader icon="o-user-circle">
                  Account &amp; Order
                </DropdownHeader>
                <DropdownList>
                  <DropdownListItem
                    icon="pencil-square"
                    onClick={() => setLastDropdownAction('Edit')}
                  >
                    Edit record
                  </DropdownListItem>
                  <DropdownListItem
                    icon="document-duplicate"
                    badge="New"
                    badgeColor="info"
                    onClick={() => setLastDropdownAction('Duplicate')}
                  >
                    Duplicate
                  </DropdownListItem>
                  <DropdownListItem
                    image={SAMPLE_AVATAR_SQUARE}
                    onClick={() => setLastDropdownAction('Assign owner')}
                  >
                    Assign owner
                  </DropdownListItem>
                  <DropdownListItem
                    icon="arrow-path"
                    loading
                    closeOnClick={false}
                    onClick={() => setLastDropdownAction('Syncing')}
                  >
                    Syncing item
                  </DropdownListItem>
                  <DropdownListItem
                    icon="lock-closed"
                    disabled
                    onClick={() => setLastDropdownAction('Disabled')}
                  >
                    Locked action
                  </DropdownListItem>
                  <DropdownListItem
                    tag="a"
                    href="#dropdown-link"
                    icon="arrow-top-right-on-square"
                    onClick={(e) => {
                      e.preventDefault();
                      setLastDropdownAction('Opened link');
                    }}
                  >
                    Open link
                  </DropdownListItem>
                  <DropdownListItem
                    color="danger"
                    icon="trash"
                    onClick={() => setLastDropdownAction('Delete')}
                  >
                    Delete record
                  </DropdownListItem>
                </DropdownList>
              </Dropdown>

              <Dropdown
                width="xs"
                placement="bottom-end"
                trigger={
                  <Button outlined color="primary" icon="funnel">
                    Filter: {selectedFilter}
                  </Button>
                }
              >
                <DropdownList>
                  {(['all', 'active', 'archived'] as const).map((filter) => (
                    <DropdownListItem
                      key={filter}
                      icon={selectedFilter === filter ? 'check' : undefined}
                      selected={selectedFilter === filter}
                      color={selectedFilter === filter ? 'primary' : 'gray'}
                      onClick={() => {
                        setSelectedFilter(filter);
                        setLastDropdownAction(`Filter -> ${filter}`);
                      }}
                    >
                      <span className="capitalize">{filter}</span>
                    </DropdownListItem>
                  ))}
                </DropdownList>
              </Dropdown>

              <Dropdown
                maxHeight="11rem"
                trigger={
                  <Button color="gray" icon="list-bullet">
                    Scrollable list
                  </Button>
                }
              >
                <DropdownList>
                  {Array.from({ length: 12 }, (_, idx) => (
                    <DropdownListItem
                      key={idx}
                      onClick={() =>
                        setLastDropdownAction(`Item ${idx + 1}`)
                      }
                    >
                      Menu item {idx + 1}
                    </DropdownListItem>
                  ))}
                </DropdownList>
              </Dropdown>
            </div>

            <p className="text-xs text-fi-muted">
              Last selected action:{' '}
              <span className="font-mono font-medium text-fi-text">
                {lastDropdownAction}
              </span>{' '}
              · Press <span className="font-mono">Escape</span> or click outside
              to close (focus returns to trigger on Escape).
            </p>
          </div>
        </section>

        {/* 15. Modal — PRIM-024-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Modal — <span className="font-mono text-sm">PRIM-024-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Portal dialog &amp; slide-over with 300ms transitions, default sm
              (384px) width, focus trap &amp; restore, Escape/overlay close,
              sticky header/footer, alertdialog role, and stacked overlay
              management (z-40 → z-50).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-6">
            <Button onClick={() => setModalDefaultOpen(true)}>
              Centered (sm)
            </Button>
            <Button color="danger" onClick={() => setModalAlertOpen(true)}>
              Alert (center + icon)
            </Button>
            <Button
              color="gray"
              onClick={() => setModalSlideEndOpen(true)}
            >
              Slide-over (end)
            </Button>
            <Button
              color="gray"
              onClick={() => setModalSlideStartOpen(true)}
            >
              Slide-over (start)
            </Button>
            <Button
              color="info"
              outlined
              onClick={() => setModalStickyOpen(true)}
            >
              Sticky header/footer
            </Button>
            <Button
              color="warning"
              outlined
              onClick={() => setModalStackBaseOpen(true)}
            >
              Stacked modals
            </Button>

            {/* Default centered modal */}
            <Modal
              open={modalDefaultOpen}
              onClose={() => setModalDefaultOpen(false)}
              eyebrow="Order #OR-4821"
              heading="Edit shipping note"
              description="Update delivery instructions visible to the courier."
              icon="o-pencil-square"
              iconColor="primary"
              footer={
                <>
                  <Button
                    color="gray"
                    onClick={() => setModalDefaultOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={() => setModalDefaultOpen(false)}>
                    Save changes
                  </Button>
                </>
              }
            >
              <InputWrapper>
                <Input placeholder="Leave at front desk..." />
              </InputWrapper>
            </Modal>

            {/* Alert confirmation modal */}
            <Modal
              open={modalAlertOpen}
              onClose={() => setModalAlertOpen(false)}
              alert
              alignment="center"
              footerActionsAlignment="center"
              heading="Delete order?"
              description="This action cannot be undone. All invoice line items will be permanently removed."
              icon="o-exclamation-triangle"
              iconColor="danger"
              footer={
                <>
                  <Button
                    color="gray"
                    onClick={() => setModalAlertOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="danger"
                    onClick={() => setModalAlertOpen(false)}
                  >
                    Delete
                  </Button>
                </>
              }
            />

            {/* Slide-over end */}
            <Modal
              open={modalSlideEndOpen}
              onClose={() => setModalSlideEndOpen(false)}
              slideOver
              slideOverPosition="end"
              width="md"
              heading="Customer summary"
              description="Slides from end edge (mirrors automatically in RTL)."
              stickyHeader
              stickyFooter
              footer={
                <Button onClick={() => setModalSlideEndOpen(false)}>
                  Done
                </Button>
              }
            >
              <p className="text-sm text-fi-muted">
                Full-height panel (h-dvh) with zero border radius and 300ms
                translate transition.
              </p>
            </Modal>

            {/* Slide-over start */}
            <Modal
              open={modalSlideStartOpen}
              onClose={() => setModalSlideStartOpen(false)}
              slideOver
              slideOverPosition="start"
              width="sm"
              heading="Start-edge slide-over"
              description="Slides from start edge (mirrors in RTL)."
              footer={
                <Button
                  color="gray"
                  onClick={() => setModalSlideStartOpen(false)}
                >
                  Close
                </Button>
              }
            >
              <p className="text-sm text-fi-muted">
                Press Tab to verify focus trap stays inside this panel.
              </p>
            </Modal>

            {/* Sticky header/footer modal */}
            <Modal
              open={modalStickyOpen}
              onClose={() => setModalStickyOpen(false)}
              width="lg"
              heading="Release checklist"
              description="Scroll body content while header and footer remain pinned."
              stickyHeader
              stickyFooter
              footer={
                <>
                  <Button
                    color="gray"
                    onClick={() => setModalStickyOpen(false)}
                  >
                    Close
                  </Button>
                  <Button onClick={() => setModalStickyOpen(false)}>
                    Approve
                  </Button>
                </>
              }
            >
              {Array.from({ length: 14 }, (_, i) => (
                <p key={i} className="text-sm text-fi-muted">
                  Checklist item {i + 1}: Verify design tokens, contrast ratios,
                  dark mode, and RTL mirroring before shipping.
                </p>
              ))}
            </Modal>

            {/* Stacked modals */}
            <Modal
              open={modalStackBaseOpen}
              onClose={() => setModalStackBaseOpen(false)}
              width="md"
              heading="Base modal (z-40)"
              description="Open the secondary modal to confirm only one overlay stays visible."
              footer={
                <>
                  <Button
                    color="gray"
                    onClick={() => setModalStackBaseOpen(false)}
                  >
                    Close
                  </Button>
                  <Button onClick={() => setModalStackTopOpen(true)}>
                    Open stacked modal
                  </Button>
                </>
              }
            >
              <p className="text-sm text-fi-muted">
                While the upper modal is open, this overlay fades to opacity-0
                and Escape closes only the top modal.
              </p>
            </Modal>

            <Modal
              open={modalStackTopOpen}
              onClose={() => setModalStackTopOpen(false)}
              width="xs"
              heading="Top modal (z-50)"
              description="Only this backdrop renders visibly."
              footer={
                <Button onClick={() => setModalStackTopOpen(false)}>
                  Close top
                </Button>
              }
            />
          </div>
        </section>

        {/* 16. Tabs — PRIM-027-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Tabs — <span className="font-mono text-sm">PRIM-027-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Floating (default) &amp; contained strips, horizontal &amp;
              vertical layouts, icons, badges, primary-700/400 active text.
            </p>
          </div>
          <div className="flex flex-col gap-y-8 p-6">
            <div className="flex flex-col gap-3 rounded-lg bg-fi-body p-6">
              <span className="text-xs font-medium text-fi-muted">
                Floating horizontal (active: {floatingTab})
              </span>
              <Tabs label="Order overview tabs">
                <TabsItem
                  active={floatingTab === 'overview'}
                  icon="o-squares-2x2"
                  onClick={() => setFloatingTab('overview')}
                >
                  Overview
                </TabsItem>
                <TabsItem
                  active={floatingTab === 'orders'}
                  icon="o-shopping-bag"
                  badge={12}
                  onClick={() => setFloatingTab('orders')}
                >
                  Orders
                </TabsItem>
                <TabsItem
                  active={floatingTab === 'notes'}
                  icon="o-chat-bubble-left"
                  badge="3"
                  badgeColor="danger"
                  onClick={() => setFloatingTab('notes')}
                >
                  Notes
                </TabsItem>
              </Tabs>
            </div>

            <div className="overflow-hidden rounded-xl bg-fi-surface ring-1 ring-fi-ring-surface">
              <Tabs contained label="Contained order tabs">
                <TabsItem
                  active={containedTab === 'details'}
                  onClick={() => setContainedTab('details')}
                >
                  Details
                </TabsItem>
                <TabsItem
                  active={containedTab === 'shipping'}
                  badge="Ready"
                  badgeColor="success"
                  onClick={() => setContainedTab('shipping')}
                >
                  Shipping
                </TabsItem>
                <TabsItem
                  active={containedTab === 'history'}
                  onClick={() => setContainedTab('history')}
                >
                  History
                </TabsItem>
              </Tabs>
              <div className="p-4 text-sm text-fi-muted">
                Active contained tab:{' '}
                <span className="font-medium text-fi-text">
                  {containedTab}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-lg bg-fi-body p-4">
                <span className="text-xs font-medium text-fi-muted">
                  Floating vertical
                </span>
                <div className="flex">
                  <Tabs vertical label="Vertical floating tabs">
                    {(['general', 'billing', 'security'] as const).map(
                      (tab) => (
                        <TabsItem
                          key={tab}
                          active={verticalTab === tab}
                          onClick={() => setVerticalTab(tab)}
                        >
                          <span className="capitalize">{tab}</span>
                        </TabsItem>
                      )
                    )}
                  </Tabs>
                </div>
              </div>

              <div className="flex overflow-hidden rounded-xl bg-fi-surface ring-1 ring-fi-ring-surface">
                <Tabs contained vertical label="Vertical contained tabs">
                  {(['general', 'billing', 'security'] as const).map((tab) => (
                    <TabsItem
                      key={tab}
                      active={verticalTab === tab}
                      badge={tab === 'security' ? '!' : undefined}
                      badgeColor="warning"
                      onClick={() => setVerticalTab(tab)}
                    >
                      <span className="capitalize">{tab}</span>
                    </TabsItem>
                  ))}
                </Tabs>
                <div className="p-4 text-sm text-fi-muted">
                  Selected: <span className="text-fi-text">{verticalTab}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 17. Pagination — PRIM-025-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Pagination —{' '}
              <span className="font-mono text-sm">PRIM-025-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Container-query responsive pager (@4xl full strip + overview, @md
              per-page select), extreme links, ellipsis, simple mode.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-fi-muted">
                Full container (with overview, extreme links, ellipsis, per-page)
              </span>
              <Pagination
                page={pageFull}
                pageCount={12}
                total={284}
                perPage={perPage}
                pageOptions={[10, 25, 50]}
                extremeLinks
                onPageChange={setPageFull}
                onPerPageChange={(next) => {
                  setPerPage(next);
                  setPageFull(1);
                }}
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-fi-border pt-4">
              <span className="text-xs font-medium text-fi-muted">
                Simple mode (prev/next at all widths, page {pageSimple} of 5)
              </span>
              <Pagination
                simple
                page={pageSimple}
                pageCount={5}
                onPageChange={setPageSimple}
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-fi-border pt-4">
              <span className="text-xs font-medium text-fi-muted">
                Narrow embedded container (verifies @container compact mode)
              </span>
              <div className="max-w-sm rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface">
                <Pagination
                  page={pageCompact}
                  pageCount={8}
                  total={80}
                  perPage={10}
                  pageOptions={[10, 25, 50]}
                  onPageChange={setPageCompact}
                  onPerPageChange={() => {}}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 18. Breadcrumbs — PRIM-004-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Breadcrumbs —{' '}
              <span className="font-mono text-sm">PRIM-004-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Ordered trail with 8px gaps, dual LTR/RTL chevron separators,
              wrapping on narrow viewports, aria-current=&quot;page&quot; on
              final item.
            </p>
          </div>
          <div className="p-6">
            <Breadcrumbs
              items={[
                {
                  label: 'Dashboard',
                  href: '#dashboard',
                  onClick: (e) => e.preventDefault(),
                },
                {
                  label: 'Shop',
                  href: '#shop',
                  onClick: (e) => e.preventDefault(),
                },
                {
                  label: 'Orders',
                  href: '#orders',
                  onClick: (e) => e.preventDefault(),
                },
                { label: 'OR-482193' },
              ]}
            />
          </div>
        </section>

        {/* 19. Actions — PRIM-001-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Actions — <span className="font-mono text-sm">PRIM-001-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              12px gap row container with start, center, end (flex-row-reverse),
              between, fullWidth equal grid, and null render when empty.
            </p>
          </div>
          <div className="flex flex-col gap-y-5 p-6">
            {(['start', 'center', 'end', 'between'] as const).map((align) => (
              <div key={align} className="flex flex-col gap-1.5">
                <span className="font-mono text-xs text-fi-muted">
                  alignment=&quot;{align}&quot;
                  {align === 'end'
                    ? ' (DOM order: Primary then Cancel; flex-row-reverse displays Cancel then Primary)'
                    : ''}
                </span>
                <div className="rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
                  <Actions alignment={align}>
                    <Button size="sm">Primary</Button>
                    <Button size="sm" color="gray">
                      Cancel
                    </Button>
                  </Actions>
                </div>
              </div>
            ))}

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-fi-muted">
                fullWidth (equal auto-fit columns)
              </span>
              <div className="rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
                <Actions fullWidth>
                  <Button size="sm" color="gray">
                    Cancel
                  </Button>
                  <Button size="sm">Save changes</Button>
                </Actions>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-fi-muted">
                Empty Actions check (emits zero DOM node inside box)
              </span>
              <div className="min-h-6 rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
                <Actions>{false}{null}</Actions>
              </div>
            </div>
          </div>
        </section>

        {/* 20. Card — PRIM-008-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Card — <span className="font-mono text-sm">PRIM-008-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Alias wrapper rendering a headerless contained Section (12px
              radius, shadow-sm, ring, p-6 content). Zero .fi-card class
              invented.
            </p>
          </div>
          <div className="bg-fi-body p-6">
            <Card>
              <p className="text-sm font-medium text-fi-text">
                Card content surface
              </p>
              <p className="mt-1 text-sm text-fi-muted">
                Composed directly on{' '}
                <span className="font-mono">&lt;Section contained&gt;</span> — no{' '}
                <span className="font-mono">.fi-card</span> class exists in
                production Filament CSS.
              </p>
            </Card>
          </div>
        </section>

        {/* Batch 4 Header */}
        <div className="border-t border-fi-border pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="info" size="sm">
              Batch 4 of 4
            </Badge>
            <span className="text-sm font-medium text-fi-muted">
              Callout, EmptyState, Fieldset, Section, LoadingIndicator,
              LoadingPlaceholder, LoadingSection
            </span>
          </div>
        </div>

        {/* 21. Callout — PRIM-007-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Callout — <span className="font-mono text-sm">PRIM-007-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              16px padding, 12px gap/radius, ring-only chrome, exact
              color-mix(in oklab, ... 90%, color-400) tint, footer actions, and
              caller-supplied top-end controls.
            </p>
          </div>
          <div className="flex flex-col gap-y-4 bg-fi-body p-6">
            {FILAMENT_COLORS.map((color) => (
              <Callout
                key={color}
                color={color}
                icon={
                  color === 'danger'
                    ? 'o-x-circle'
                    : color === 'warning'
                      ? 'o-exclamation-triangle'
                      : color === 'success'
                        ? 'o-check-circle'
                        : 'o-information-circle'
                }
                heading={`${color.charAt(0).toUpperCase() + color.slice(1)} callout`}
                description={
                  <>
                    <p>
                      Tinted with Filament&apos;s exact{' '}
                      <span className="font-mono">color-mix(in oklab)</span>{' '}
                      surface mix and subtle semantic ring.
                    </p>
                    <p>Second paragraph spacing verified (mt-1).</p>
                  </>
                }
                footer={
                  color === 'warning' ? (
                    <>
                      <Button size="xs" color="warning">
                        Review changes
                      </Button>
                      <Button size="xs" color="gray">
                        Dismiss later
                      </Button>
                    </>
                  ) : undefined
                }
              />
            ))}

            {calloutDismissed ? (
              <div>
                <Button
                  size="xs"
                  color="gray"
                  onClick={() => setCalloutDismissed(false)}
                >
                  Restore dismissible callout
                </Button>
              </div>
            ) : (
              <Callout
                color="info"
                icon="o-bell"
                heading="Caller-supplied controls"
                description="Callout has no built-in dismiss state; click the top-end IconButton to test caller-owned removal."
                controls={
                  <IconButton
                    icon="o-x-mark"
                    label="Dismiss notice"
                    size="sm"
                    onClick={() => setCalloutDismissed(true)}
                  />
                }
              />
            )}
          </div>
        </section>

        {/* 22. EmptyState — PRIM-010-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              EmptyState —{' '}
              <span className="font-mono text-sm">PRIM-010-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Contained default (48px vertical padding, 512px centered content),
              compact horizontal start-aligned (24px), not-contained bare, and
              semantic icon circle tints.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 bg-fi-body p-6">
            <EmptyState
              icon="o-inbox"
              heading="No orders yet"
              description="Orders will appear here once customers complete checkout in the storefront."
              footer={<Button icon="plus">Create order</Button>}
            />

            <EmptyState
              compact
              icon="o-folder-open"
              iconColor="gray"
              heading="No attachments"
              description="Upload invoices or shipping labels to attach them to this order."
              footer={
                <Button size="sm" color="gray" icon="arrow-up-tray">
                  Upload file
                </Button>
              }
            />

            <EmptyState
              contained={false}
              icon="o-magnifying-glass"
              iconColor="warning"
              heading="No matching records"
              headingAs="h3"
              description="Not-contained variant strips card chrome while preserving spacing."
            />
          </div>
        </section>

        {/* 23. Fieldset — PRIM-011-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Fieldset — <span className="font-mono text-sm">PRIM-011-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Native &lt;fieldset&gt;/&lt;legend&gt; with real border, -ms-2
              px-2 border-gap legend, danger required asterisk, sr-only hidden
              legend, not-contained, and native disabled cascade.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
            <Fieldset label="Shipping address" required>
              <div className="grid gap-3">
                <InputWrapper>
                  <Input placeholder="Street address" />
                </InputWrapper>
                <InputWrapper>
                  <Input placeholder="City" />
                </InputWrapper>
              </div>
            </Fieldset>

            <Fieldset label="Read-only group" disabled>
              <div className="grid gap-3">
                <InputWrapper disabled>
                  <Input defaultValue="Native disabled cascade" />
                </InputWrapper>
                <label className="inline-flex items-center gap-2 text-sm text-fi-muted">
                  <InputCheckbox defaultChecked />
                  <span>Disabled via fieldset</span>
                </label>
              </div>
            </Fieldset>

            <Fieldset label="Not contained group" contained={false}>
              <InputWrapper>
                <Input placeholder="Bare top-padded fieldset" />
              </InputWrapper>
            </Fieldset>

            <Fieldset label="Hidden accessible legend" labelHidden>
              <InputWrapper>
                <Input placeholder="Legend is sr-only in DOM" />
              </InputWrapper>
            </Fieldset>
          </div>
        </section>

        {/* 24. Section — PRIM-026-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              Section — <span className="font-mono text-sm">PRIM-026-001</span>
            </h2>
            <p className="text-sm text-fi-muted">
              Contained, compact, secondary, divided, not-contained, aside (1:2
              at md+), contentBefore, afterHeader negative-margin ladder, and
              collapsible with localStorage persistence.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 bg-fi-body p-6">
            <Section
              icon="o-user-circle"
              iconColor="primary"
              heading="Customer profile"
              description="Header with icon, description, stable-height afterHeader actions, and footer."
              afterHeader={
                <Button size="sm" color="gray" icon="pencil-square">
                  Edit
                </Button>
              }
              footer={
                <Actions alignment="end">
                  <Button size="sm">Save</Button>
                  <Button size="sm" color="gray">
                    Cancel
                  </Button>
                </Actions>
              }
            >
              <p className="text-sm text-fi-muted">
                Standard contained Section body (p-6, rounded-xl, shadow-sm,
                ring).
              </p>
            </Section>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Section
                compact
                secondary
                heading="Compact & secondary"
                description="p-4 padding, rounded-lg radius, muted gray-50 / white/5 fill."
              >
                <p className="text-sm text-fi-muted">Compact content block.</p>
              </Section>

              <Section
                divided
                heading="Divided content"
                description="Direct children get hairline dividers and padding."
              >
                <p className="text-sm text-fi-text">First divided block</p>
                <p className="text-sm text-fi-muted">Second divided block</p>
                <p className="text-sm text-fi-muted">Third divided block</p>
              </Section>
            </div>

            <Section
              collapsible
              persistCollapsed
              persistId="gallery-demo-section"
              icon="o-adjustments-horizontal"
              heading="Collapsible (persisted in localStorage)"
              description="Click header or chevron button to toggle. State persists across reloads."
            >
              <p className="text-sm text-fi-muted">
                Content container hides when collapsed and chevron rotates 180°.
              </p>
            </Section>

            <Section
              aside
              heading="Aside layout"
              description="1:2 split at md+ (768px) with card chrome on content column."
            >
              <p className="text-sm text-fi-muted">
                Stacks into a single column below md.
              </p>
            </Section>

            <Section
              aside
              contentBefore
              compact
              heading="Aside + contentBefore"
              description="Content column flips before header at md+."
            >
              <p className="text-sm text-fi-muted">
                Content sits on start edge in LTR and end edge in RTL.
              </p>
            </Section>

            <Section
              contained={false}
              divided
              heading="Not contained + divided"
              description="No card chrome; vertical spacing with py-6 divided rows."
            >
              <p className="text-sm text-fi-text">Row one</p>
              <p className="text-sm text-fi-muted">Row two</p>
            </Section>
          </div>
        </section>

        {/* 25. LoadingIndicator, LoadingPlaceholder & LoadingSection — PRIM-021/022/023-001 */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold text-fi-text">
              LoadingIndicator, LoadingPlaceholder &amp; LoadingSection —{' '}
              <span className="font-mono text-sm">
                PRIM-021-001 / PRIM-022-001 / PRIM-023-001
              </span>
            </h2>
            <p className="text-sm text-fi-muted">
              CSS mask-image spinner (motion-safe:animate-spin, forced-colors
              support), inline/centered placeholder, and section-footprint
              status placeholder. InternalLoadingSpinner has been completely
              removed.
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div>
              <p className="mb-3 text-xs font-medium text-fi-muted">
                LoadingIndicator sizes (xs–2xl) &amp; currentColor inheritance
              </p>
              <div className="flex flex-wrap items-end gap-6">
                {(['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).map(
                  (size) => (
                    <div
                      key={size}
                      className="flex flex-col items-center gap-2 text-primary-600 dark:text-primary-400"
                    >
                      <LoadingIndicator size={size} />
                      <span className="font-mono text-xs text-fi-muted">
                        {size}
                      </span>
                    </div>
                  )
                )}
                <LoadingIndicator
                  size="lg"
                  className="text-danger-600 dark:text-danger-400"
                />
                <LoadingIndicator
                  size="lg"
                  className="text-success-600 dark:text-success-400"
                />
                <LoadingIndicator
                  size="lg"
                  className="text-gray-500 dark:text-gray-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-fi-border pt-4">
              <LoadingPlaceholder />
              <LoadingPlaceholder label="Loading orders…" />
              <div className="w-full rounded-lg bg-fi-body p-6 ring-1 ring-fi-ring-surface">
                <LoadingPlaceholder centered label="Centered placeholder…" />
              </div>
            </div>

            <div className="border-t border-fi-border pt-4">
              <p className="mb-3 text-xs font-medium text-fi-muted">
                LoadingSection (role=&quot;status&quot;) inside 3-column grid
              </p>
              <div className="grid grid-cols-1 gap-4 bg-fi-body p-4 md:grid-cols-3">
                <LoadingSection height="10rem" label="Fetching metrics…" />
                <LoadingSection
                  height="10rem"
                  columnSpan={2}
                  label="Loading revenue chart…"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
