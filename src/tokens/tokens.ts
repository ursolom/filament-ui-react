/**
 * Filament 5.x Typed Token Registry — 01-design-system/*
 *
 * Every row mirrors the pinned source specifications:
 * - filamentphp/filament 5.x @ 5a081a5ee54487f36924ccc6c7a3455184e2248d
 * - filamentphp/demo     5.x @ c2e48081a5462083f2f8c6e84420374395360e96
 *
 * Confidence labels are preserved verbatim.
 */

export type ConfidenceLabel =
  | 'VERIFIED — SOURCE CONFIRMED'
  | 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE'
  | 'UNVERIFIED — REQUIRES SOURCE INSPECTION';

export type ShadeStep =
  | '50'
  | '100'
  | '200'
  | '300'
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900'
  | '950';

export const SHADE_STEPS: readonly ShadeStep[] = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

export interface ColorRampEntry {
  tokenId: string;
  shade: ShadeStep;
  value: string;
  cssVar: string;
  source: string;
  confidence: ConfidenceLabel;
}

/** WCAG contrast constants — COLORS.md §1 — VERIFIED (Color.php#L15) */
export const CONTRAST_CONSTANTS = {
  aaText: 4.5,
  aaLargeText: 3.0,
  aaNonText: 3.0,
  aaaText: 7.0,
  aaaLargeText: 4.5,
} as const;

/** Gray ramp — Zinc (all three sets) — COLORS.md §2 — VERIFIED (Color.php#L78-88) */
export const GRAY_ZINC_RAMP: readonly ColorRampEntry[] = [
  { tokenId: 'TOKEN-COLOR-GRAY-50', shade: '50', value: 'oklch(0.985 0 0)', cssVar: '--gray-50', source: 'Color.php#L78', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-100', shade: '100', value: 'oklch(0.967 0.001 286.375)', cssVar: '--gray-100', source: 'Color.php#L79', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-200', shade: '200', value: 'oklch(0.92 0.004 286.32)', cssVar: '--gray-200', source: 'Color.php#L80', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-300', shade: '300', value: 'oklch(0.871 0.006 286.286)', cssVar: '--gray-300', source: 'Color.php#L81', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-400', shade: '400', value: 'oklch(0.705 0.015 286.067)', cssVar: '--gray-400', source: 'Color.php#L82', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-500', shade: '500', value: 'oklch(0.552 0.016 285.938)', cssVar: '--gray-500', source: 'Color.php#L83', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-600', shade: '600', value: 'oklch(0.442 0.017 285.786)', cssVar: '--gray-600', source: 'Color.php#L84', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-700', shade: '700', value: 'oklch(0.37 0.013 285.805)', cssVar: '--gray-700', source: 'Color.php#L85', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-800', shade: '800', value: 'oklch(0.274 0.006 286.033)', cssVar: '--gray-800', source: 'Color.php#L86', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-900', shade: '900', value: 'oklch(0.21 0.006 285.885)', cssVar: '--gray-900', source: 'Color.php#L87', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-GRAY-950', shade: '950', value: 'oklch(0.141 0.005 285.823)', cssVar: '--gray-950', source: 'Color.php#L88', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

/** Primary ramp — Amber (Production default; Warning in all sets) — COLORS.md §3 — VERIFIED (Color.php#L204-214) */
export const AMBER_RAMP: readonly ColorRampEntry[] = [
  { tokenId: 'TOKEN-COLOR-PRIMARY-50', shade: '50', value: 'oklch(0.987 0.022 95.277)', cssVar: '--primary-50', source: 'Color.php#L204', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-100', shade: '100', value: 'oklch(0.962 0.059 95.617)', cssVar: '--primary-100', source: 'Color.php#L205', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-200', shade: '200', value: 'oklch(0.924 0.12 95.746)', cssVar: '--primary-200', source: 'Color.php#L206', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-300', shade: '300', value: 'oklch(0.879 0.169 91.605)', cssVar: '--primary-300', source: 'Color.php#L207', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-400', shade: '400', value: 'oklch(0.828 0.189 84.429)', cssVar: '--primary-400', source: 'Color.php#L208', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-500', shade: '500', value: 'oklch(0.769 0.188 70.08)', cssVar: '--primary-500', source: 'Color.php#L209', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-600', shade: '600', value: 'oklch(0.666 0.179 58.318)', cssVar: '--primary-600', source: 'Color.php#L210', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-700', shade: '700', value: 'oklch(0.555 0.163 48.998)', cssVar: '--primary-700', source: 'Color.php#L211', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-800', shade: '800', value: 'oklch(0.473 0.137 46.201)', cssVar: '--primary-800', source: 'Color.php#L212', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-900', shade: '900', value: 'oklch(0.414 0.112 45.904)', cssVar: '--primary-900', source: 'Color.php#L213', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-950', shade: '950', value: 'oklch(0.279 0.077 45.635)', cssVar: '--primary-950', source: 'Color.php#L214', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

/** Primary ramp — Blue (Demo override; Info in all sets) — COLORS.md §4 — VERIFIED (Color.php#L316-326) */
export const BLUE_RAMP: readonly ColorRampEntry[] = [
  { tokenId: 'TOKEN-COLOR-PRIMARY-50', shade: '50', value: 'oklch(0.97 0.014 254.604)', cssVar: '--primary-50', source: 'Color.php#L316', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-100', shade: '100', value: 'oklch(0.932 0.032 255.585)', cssVar: '--primary-100', source: 'Color.php#L317', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-200', shade: '200', value: 'oklch(0.882 0.059 254.128)', cssVar: '--primary-200', source: 'Color.php#L318', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-300', shade: '300', value: 'oklch(0.809 0.105 251.813)', cssVar: '--primary-300', source: 'Color.php#L319', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-400', shade: '400', value: 'oklch(0.707 0.165 254.624)', cssVar: '--primary-400', source: 'Color.php#L320', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-500', shade: '500', value: 'oklch(0.623 0.214 259.815)', cssVar: '--primary-500', source: 'Color.php#L321', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-600', shade: '600', value: 'oklch(0.546 0.245 262.881)', cssVar: '--primary-600', source: 'Color.php#L322', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-700', shade: '700', value: 'oklch(0.488 0.243 264.376)', cssVar: '--primary-700', source: 'Color.php#L323', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-800', shade: '800', value: 'oklch(0.424 0.199 265.638)', cssVar: '--primary-800', source: 'Color.php#L324', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-900', shade: '900', value: 'oklch(0.379 0.146 265.522)', cssVar: '--primary-900', source: 'Color.php#L325', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PRIMARY-950', shade: '950', value: 'oklch(0.282 0.091 267.935)', cssVar: '--primary-950', source: 'Color.php#L326', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

/** Danger ramp — Red (all sets) — COLORS.md §5 — VERIFIED (Color.php#L176-186) */
export const DANGER_RED_RAMP: readonly ColorRampEntry[] = [
  { tokenId: 'TOKEN-COLOR-DANGER-50', shade: '50', value: 'oklch(0.971 0.013 17.38)', cssVar: '--danger-50', source: 'Color.php#L176', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-100', shade: '100', value: 'oklch(0.936 0.032 17.717)', cssVar: '--danger-100', source: 'Color.php#L177', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-200', shade: '200', value: 'oklch(0.885 0.062 18.334)', cssVar: '--danger-200', source: 'Color.php#L178', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-300', shade: '300', value: 'oklch(0.808 0.114 19.571)', cssVar: '--danger-300', source: 'Color.php#L179', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-400', shade: '400', value: 'oklch(0.704 0.191 22.216)', cssVar: '--danger-400', source: 'Color.php#L180', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-500', shade: '500', value: 'oklch(0.637 0.237 25.331)', cssVar: '--danger-500', source: 'Color.php#L181', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-600', shade: '600', value: 'oklch(0.577 0.245 27.325)', cssVar: '--danger-600', source: 'Color.php#L182', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-700', shade: '700', value: 'oklch(0.505 0.213 27.518)', cssVar: '--danger-700', source: 'Color.php#L183', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-800', shade: '800', value: 'oklch(0.444 0.177 26.899)', cssVar: '--danger-800', source: 'Color.php#L184', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-900', shade: '900', value: 'oklch(0.396 0.141 25.723)', cssVar: '--danger-900', source: 'Color.php#L185', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DANGER-950', shade: '950', value: 'oklch(0.258 0.092 26.042)', cssVar: '--danger-950', source: 'Color.php#L186', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

/** Success ramp — Green (all sets) — COLORS.md §6 — VERIFIED (Color.php#L246-256) */
export const SUCCESS_GREEN_RAMP: readonly ColorRampEntry[] = [
  { tokenId: 'TOKEN-COLOR-SUCCESS-50', shade: '50', value: 'oklch(0.982 0.018 155.826)', cssVar: '--success-50', source: 'Color.php#L246', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-100', shade: '100', value: 'oklch(0.962 0.044 156.743)', cssVar: '--success-100', source: 'Color.php#L247', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-200', shade: '200', value: 'oklch(0.925 0.084 155.995)', cssVar: '--success-200', source: 'Color.php#L248', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-300', shade: '300', value: 'oklch(0.871 0.15 154.449)', cssVar: '--success-300', source: 'Color.php#L249', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-400', shade: '400', value: 'oklch(0.792 0.209 151.711)', cssVar: '--success-400', source: 'Color.php#L250', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-500', shade: '500', value: 'oklch(0.723 0.219 149.579)', cssVar: '--success-500', source: 'Color.php#L251', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-600', shade: '600', value: 'oklch(0.627 0.194 149.214)', cssVar: '--success-600', source: 'Color.php#L252', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-700', shade: '700', value: 'oklch(0.527 0.154 150.069)', cssVar: '--success-700', source: 'Color.php#L253', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-800', shade: '800', value: 'oklch(0.448 0.119 151.328)', cssVar: '--success-800', source: 'Color.php#L254', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-900', shade: '900', value: 'oklch(0.393 0.095 152.535)', cssVar: '--success-900', source: 'Color.php#L255', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SUCCESS-950', shade: '950', value: 'oklch(0.266 0.065 152.934)', cssVar: '--success-950', source: 'Color.php#L256', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface RoleTokenEntry {
  tokenId: string;
  cssVar: string;
  light: string;
  dark: string;
  source: string;
  confidence: ConfidenceLabel;
}

/** Surface / text / state role tokens — COLORS.md §7 (18 tokens) */
export const SEMANTIC_ROLE_TOKENS: readonly RoleTokenEntry[] = [
  { tokenId: 'TOKEN-COLOR-BODY-BG', cssVar: '--role-body-bg', light: 'gray-50', dark: 'gray-950', source: 'layout.css#L6', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SURFACE-BG', cssVar: '--role-surface-bg', light: 'white', dark: 'gray-900', source: 'section.css#L22', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-TOPBAR-BG', cssVar: '--role-topbar-bg', light: 'white', dark: 'gray-900', source: 'topbar.css#L10', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SIDEBAR-BG', cssVar: '--role-sidebar-bg', light: 'white (lg: transparent)', dark: 'gray-900 (lg: transparent)', source: 'sidebar.css#L65', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-TEXT', cssVar: '--role-text', light: 'gray-950', dark: 'white', source: 'layout.css#L6', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-LABEL', cssVar: '--role-label', light: 'gray-950 / gray-700 nav', dark: 'white / gray-200 nav', source: 'field.css#L34, sidebar.css#L234', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-MUTED', cssVar: '--role-muted', light: 'gray-500', dark: 'gray-400', source: 'section.css#L232', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-PLACEHOLDER', cssVar: '--role-placeholder', light: 'gray-400', dark: 'gray-500', source: 'input/index.css#L2', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-BORDER', cssVar: '--role-border', light: 'gray-200', dark: 'white/10', source: 'container.css#L13', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-RING-SURFACE', cssVar: '--role-ring-surface', light: 'gray-950/5 (controls /10)', dark: 'white/10 (controls /20)', source: 'section.css#L22, input/wrapper.css#L2', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-HOVER-FILL', cssVar: '--role-hover-fill', light: 'gray-50 / gray-100 sidebar', dark: 'white/5', source: 'topbar.css#L64, sidebar.css#L204', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-ACTIVE-NAV', cssVar: '--role-active-nav-bg', light: 'bg gray-100, text primary-700', dark: 'bg white/5, text primary-400', source: 'sidebar.css#L180', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-FOCUS-RING', cssVar: '--role-focus-ring', light: 'primary-600 (ring-2)', dark: 'primary-500', source: 'input/wrapper.css#L5', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-ERROR', cssVar: '--role-error-text', light: 'danger-600', dark: 'danger-400 text / danger-500 ring', source: 'field.css#L82, input/wrapper.css#L21', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-DISABLED', cssVar: '--role-disabled-bg', light: 'opacity 0.7, gray-50 bg, gray-500 text', dark: 'opacity 0.7, transparent bg, gray-400 text', source: 'button.css#L28, input/wrapper.css#L13', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-BACKDROP', cssVar: '--role-backdrop', light: 'gray-950/50', dark: 'gray-950/75', source: 'modal.css#L119, sidebar.css#L81', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-INPUT-BG', cssVar: '--role-input-bg', light: 'white', dark: 'white/5', source: 'input/wrapper.css#L2', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-COLOR-SELECTED-ROW', cssVar: '--role-selected-row', light: 'primary-600 (2px inset)', dark: 'primary-500', source: 'row.css#L32', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface TypeScaleEntry {
  tokenId: string;
  role: string;
  utility: string;
  sample: string;
  sizeNote: string;
  weight: string;
  confidence: ConfidenceLabel;
}

/** Type scale — TYPOGRAPHY.md §2 (21 tokens) */
export const TYPOGRAPHY_TOKENS: readonly TypeScaleEntry[] = [
  { tokenId: 'TOKEN-TYPE-PAGE-HEADING', role: 'Page H1', utility: 'text-2xl sm:text-3xl font-bold tracking-tight', sample: 'Orders', sizeNote: '24/32 → 30/36 at sm', weight: '700', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-SIMPLE-HEADING', role: 'Auth / Simple H1', utility: 'text-2xl font-bold tracking-tight', sample: 'Sign in', sizeNote: '24/32', weight: '700', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-LOGO', role: 'Brand logo text', utility: 'text-xl leading-5 font-bold tracking-tight', sample: 'Filament Demo', sizeNote: '20/20', weight: '700', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-PAGE-SUBHEADING', role: 'Page subheading', utility: 'text-lg text-gray-600 dark:text-gray-400', sample: 'Manage customer orders and fulfillment status.', sizeNote: '18/28', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-SECTION-HEADING', role: 'Section / Table / Modal heading', utility: 'text-base leading-6 font-semibold', sample: 'Order Details', sizeNote: '16/24', weight: '600', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-BODY', role: 'Default UI text', utility: 'text-sm', sample: 'Default schema body copy renders at 14px.', sizeNote: '14/20', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-LABEL', role: 'Field / Entry label', utility: 'text-sm font-medium', sample: 'Customer Name', sizeNote: '14/20', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-NAV-ITEM', role: 'Sidebar / Topbar label', utility: 'text-sm font-medium', sample: 'Products', sizeNote: '14/20', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-GROUP-LABEL', role: 'Nav group label', utility: 'text-sm leading-6 font-medium text-gray-500 dark:text-gray-400', sample: 'Shop', sizeNote: '14/24', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-BUTTON', role: 'Button label', utility: 'text-sm font-medium', sample: 'New Order', sizeNote: '14/20 (xs: 12/16)', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-INPUT', role: 'Input text', utility: 'text-sm leading-6', sample: 'example@filamentphp.com', sizeNote: '14/24 (lg: 16/24)', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-DESCRIPTION', role: 'Section / Modal description', utility: 'text-sm text-gray-500 dark:text-gray-400', sample: 'Configure billing and shipping information.', sizeNote: '14/20', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-HELPER-ERROR', role: 'Helper / Error text', utility: 'text-sm text-danger-600 dark:text-danger-400', sample: 'The email field is required.', sizeNote: '14/20', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-TABLE-HEADER', role: 'Table header cell', utility: 'text-sm font-semibold', sample: 'Total Price', sizeNote: '14/20', weight: '600', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-TABLE-CELL', role: 'Table body cell', utility: 'text-sm leading-6', sample: 'OR-482193', sizeNote: '14/24', weight: '400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-BADGE', role: 'Badge', utility: 'text-xs font-medium', sample: 'Processing', sizeNote: '12/16', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-BREADCRUMB', role: 'Breadcrumb item', utility: 'text-sm font-medium text-gray-500 dark:text-gray-400', sample: 'Shop / Orders', sizeNote: '14/20', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-STAT-VALUE', role: 'Stats widget value', utility: 'text-3xl font-semibold tracking-tight tabular-nums', sample: '$192.1k', sizeNote: '30/36', weight: '600', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-STAT-LABEL', role: 'Stats label / description', utility: 'text-sm font-medium text-gray-500 dark:text-gray-400', sample: 'Revenue', sizeNote: '14/20', weight: '500/400', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-EYEBROW', role: 'Modal eyebrow', utility: 'text-xs font-medium text-gray-500 dark:text-gray-400', sample: 'Confirmation', sizeNote: '12/16', weight: '500', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TYPE-MONO', role: 'Code values', utility: 'font-mono text-sm', sample: 'filament:theme:mode', sizeNote: '14/20 typical', weight: '400', confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
] as const;

export interface SpacingTokenEntry {
  tokenId: string;
  label: string;
  value: string;
  cssVar?: string;
  widthClass?: string;
  widthVar?: string;
  confidence: ConfidenceLabel;
}

/** Spacing & shell sizing — DESIGN_TOKENS.md §2 & SPACING_AND_SIZING.md §1–2 */
export const SPACING_TOKENS: readonly SpacingTokenEntry[] = [
  { tokenId: 'TOKEN-SIDEBAR-WIDTH', label: 'Sidebar expanded', value: '20rem (320px)', cssVar: '--sidebar-width', widthVar: 'var(--sidebar-width)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SIDEBAR-COLLAPSED-WIDTH', label: 'Sidebar collapsed rail', value: '4.5rem (72px)', cssVar: '--sidebar-collapsed-width', widthVar: 'var(--sidebar-collapsed-width)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-TOPBAR-HEIGHT', label: 'Topbar / Sidebar header (Demo: no topbar)', value: '4rem (64px)', cssVar: '--topbar-height', widthVar: 'var(--topbar-height)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-CONTENT-MAX-WIDTH', label: 'Content max-width (.fi-width-7xl)', value: '80rem (1280px)', cssVar: '--content-max-width', widthClass: 'w-full max-w-7xl', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SIMPLE-MAX-WIDTH', label: 'Simple / Auth card max-width (.fi-width-lg)', value: '32rem (512px)', cssVar: '--simple-max-width', widthClass: 'w-full max-w-lg', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-PAGE-PADDING-INLINE', label: 'Page inline padding (px-4 / md:px-6 / lg:px-8)', value: '1rem / 1.5rem / 2rem', widthVar: 'var(--page-padding-inline-lg)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-PAGE-PADDING-BLOCK', label: 'Page block padding (py-8)', value: '2rem (32px)', cssVar: '--page-padding-block', widthVar: 'var(--page-padding-block)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SCHEMA-GAP', label: 'Schema gap (gap-6; dense gap-3)', value: '1.5rem / 0.75rem', cssVar: '--schema-gap', widthVar: 'var(--schema-gap)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-FIELD-GAP', label: 'Field gap label → control (gap-y-2)', value: '0.5rem (8px)', cssVar: '--field-gap', widthVar: 'var(--field-gap)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SECTION-PADDING', label: 'Section padding (p-6; compact p-4)', value: '1.5rem / 1rem', cssVar: '--section-padding', widthVar: 'var(--section-padding)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-CONTROL-PADDING', label: 'Control padding (px-3 py-1.5)', value: '0.75rem × 0.375rem', cssVar: '--control-padding-inline', widthVar: 'var(--control-padding-inline)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-CONTROL-HEIGHT', label: 'Control height (derived)', value: '≈2.25rem (≈36px)', cssVar: '--control-height', widthVar: 'var(--control-height)', confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
  { tokenId: 'TOKEN-BUTTON-PADDING', label: 'Button padding (px-3 py-2)', value: '0.75rem × 0.5rem', cssVar: '--button-padding-inline', widthVar: 'var(--button-padding-inline)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

/** Width enum cases — SPACING_AND_SIZING.md §4 — VERIFIED (Width.php) */
export const WIDTH_SCALE = [
  '3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl',
  'none', 'full', 'min', 'max', 'fit', 'prose', 'container', 'screen-sm', 'screen-md',
  'screen-lg', 'screen-xl', 'screen-2xl', 'screen',
] as const;

export interface RadiusTokenEntry {
  tokenId: string;
  utility: string;
  cssVar: string;
  value: string;
  usage: string;
  confidence: ConfidenceLabel;
}

/** Borders & radius — BORDERS_AND_RADIUS.md §1 */
export const RADIUS_TOKENS: readonly RadiusTokenEntry[] = [
  { tokenId: 'TOKEN-RADIUS-CHECKBOX', utility: 'rounded', cssVar: '--radius-checkbox', value: '0.25rem (4px)', usage: 'Checkbox input', confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
  { tokenId: 'TOKEN-RADIUS-SMALL', utility: 'rounded-md', cssVar: '--radius-small', value: '0.375rem (6px)', usage: 'Badge, avatar, dropdown item, theme-switcher btn', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-RADIUS-CONTROL', utility: 'rounded-lg', cssVar: '--radius-control', value: '0.5rem (8px)', usage: 'Button, input wrapper, nav item, dropdown panel', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-RADIUS-SECONDARY', utility: 'rounded-lg', cssVar: '--radius-secondary', value: '0.5rem (8px)', usage: 'Secondary section variant', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-RADIUS-SURFACE', utility: 'rounded-xl', cssVar: '--radius-surface', value: '0.75rem (12px)', usage: 'Section, table container, modal, toast, stats card', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-RADIUS-FULL', utility: 'rounded-full', cssVar: '--radius-full', value: '9999px', usage: 'Toggle track/thumb, circular avatar, active nav dot', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface BorderTokenEntry {
  tokenId: string;
  light: string;
  dark: string;
  usage: string;
  confidence: ConfidenceLabel;
}

/** Border & ring system — BORDERS_AND_RADIUS.md §2 */
export const BORDER_TOKENS: readonly BorderTokenEntry[] = [
  { tokenId: 'TOKEN-BORDER-SURFACE', light: 'ring-1 ring-gray-950/5', dark: 'ring-white/10', usage: 'Section, table, modal, toast, dropdown, topbar', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-CONTROL', light: 'ring-1 ring-gray-950/10', dark: 'ring-white/20', usage: 'Input wrapper, button group, pagination', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-DIVIDER', light: 'border-gray-200', dark: 'border-white/10', usage: 'Section/table/sidebar structural dividers', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-SUBTLE-DIVIDE', light: 'divide-gray-100', dark: 'divide-white/5', usage: 'Dropdown list, search results', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-OUTLINED-BUTTON', light: 'ring-1 ring-gray-300', dark: 'ring-gray-700', usage: 'Outlined gray button', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-FOCUS', light: 'ring-2 ring-primary-600', dark: 'ring-primary-500', usage: 'Input focus-within / button focus-visible', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-ERROR', light: 'ring-danger-600', dark: 'ring-danger-500', usage: 'Invalid input wrapper', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-AFFIX', light: 'border-gray-200', dark: 'border-white/10', usage: 'Separated input prefix / suffix', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-SELECTED-ROW', light: 'inset 2px primary-600', dark: 'inset 2px primary-500', usage: 'Selected table row start edge (RTL mirrored)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BORDER-GROUPED-NAV', light: '1px gray-300 line + dot gray-400', dark: 'gray-600 / gray-500', usage: 'Grouped sidebar child items', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface ShadowTokenEntry {
  tokenId: string;
  utility: string;
  usage: string;
  confidence: ConfidenceLabel;
}

/** Shadows & elevation — SHADOWS_AND_ELEVATION.md §1 */
export const SHADOW_TOKENS: readonly ShadowTokenEntry[] = [
  { tokenId: 'TOKEN-SHADOW-XS', utility: 'shadow-xs', usage: 'Topbar, simple card, sidebar header (with topbar)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SHADOW-SM', utility: 'shadow-sm', usage: 'Section, table, input wrapper, tabs contained, stats card', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SHADOW-LG', utility: 'shadow-lg', usage: 'Dropdown panel, toast card, global search results', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SHADOW-XL', utility: 'shadow-xl', usage: 'Modal window, open mobile sidebar (lg:shadow-none)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-SHADOW-NONE-DESKTOP-SIDEBAR', utility: 'lg:shadow-none lg:ring-0', usage: 'Desktop sidebar flat against body background', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface ZIndexTokenEntry {
  tokenId: string;
  cssVar: string;
  value: number;
  usage: string;
  confidence: ConfidenceLabel;
}

/** Z-index scale — SHADOWS_AND_ELEVATION.md §1 & DESIGN_TOKENS.md §2 */
export const Z_INDEX_TOKENS: readonly ZIndexTokenEntry[] = [
  { tokenId: 'Z-GLOBAL-SEARCH-RESULTS', cssVar: '--z-global-search-results', value: 10, usage: 'Global search results', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-Z-DROPDOWN', cssVar: '--z-dropdown', value: 20, usage: 'Dropdown panel', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-Z-SIDEBAR-DESKTOP', cssVar: '--z-sidebar-desktop', value: 20, usage: 'Sidebar at lg', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-Z-TOPBAR', cssVar: '--z-topbar', value: 30, usage: 'Topbar, mobile sidebar, overlay', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-Z-MODAL', cssVar: '--z-modal', value: 40, usage: 'Modal overlay & window', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-Z-MODAL-CONTENT', cssVar: '--z-modal-content', value: 50, usage: 'Modal content stack', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface MotionTokenEntry {
  tokenId: string;
  duration: string;
  cssVar?: string;
  usage: string;
  confidence: ConfidenceLabel;
}

/** Motion — ANIMATIONS_AND_TRANSITIONS.md §1 */
export const MOTION_TOKENS: readonly MotionTokenEntry[] = [
  { tokenId: 'TOKEN-MOTION-FAST', duration: '75ms', cssVar: '--motion-fast', usage: 'Hover/focus transitions (dominant, ×35 in source)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-TOGGLE', duration: '200ms ease-in-out', cssVar: '--motion-toggle', usage: 'Toggle switch track & thumb', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-OVERLAY', duration: '300ms', cssVar: '--motion-overlay', usage: 'Modal overlay opacity', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-MODAL-WINDOW', duration: '300ms', cssVar: '--motion-overlay', usage: 'Modal window scale-95→100 / slide-over', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-TOAST', duration: '300ms', cssVar: '--motion-overlay', usage: 'Toast notification enter / exit', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-SIDEBAR-OVERLAY', duration: '500ms', cssVar: '--motion-sidebar-overlay', usage: 'Mobile sidebar close overlay', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-SIDEBAR-LABEL', duration: 'delay 100ms', cssVar: '--motion-sidebar-label-delay', usage: 'Sidebar label/badge fade on expand', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-MOTION-CHEVRON', duration: 'rotate ±180deg', usage: 'Collapsible group / section chevrons', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export interface BreakpointTokenEntry {
  tokenId: string;
  variant: string;
  minWidth: string;
  minWidthPx: number;
  confidence: ConfidenceLabel;
}

/** Responsive breakpoints — RESPONSIVE_BREAKPOINTS.md §1 (zero custom overrides) */
export const BREAKPOINT_TOKENS: readonly BreakpointTokenEntry[] = [
  { tokenId: 'TOKEN-BP-SM', variant: 'sm', minWidth: '40rem (640px)', minWidthPx: 640, confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
  { tokenId: 'TOKEN-BP-MD', variant: 'md', minWidth: '48rem (768px)', minWidthPx: 768, confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
  { tokenId: 'TOKEN-BP-LG', variant: 'lg', minWidth: '64rem (1024px)', minWidthPx: 1024, confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-BP-XL', variant: 'xl', minWidth: '80rem (1280px)', minWidthPx: 1280, confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
  { tokenId: 'TOKEN-BP-2XL', variant: '2xl', minWidth: '96rem (1536px)', minWidthPx: 1536, confidence: 'INFERRED — NOT EXPLICITLY DEFINED IN SOURCE' },
] as const;

export interface IconSizeTokenEntry {
  tokenId: string;
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  sizeClass: string;
  cssVar: string;
  value: string;
  solidSet: 'micro (16)' | 'mini (20)' | 'solid (24)';
  typicalUse: string;
  confidence: ConfidenceLabel;
}

/** Icon sizes — ICONOGRAPHY.md §2 (icon.css#L1 & Heroicon.php#L659) */
export const ICON_SIZE_TOKENS: readonly IconSizeTokenEntry[] = [
  { tokenId: 'TOKEN-ICON-XS', size: 'xs', sizeClass: 'size-3', cssVar: '--icon-size-xs', value: '0.75rem (12px)', solidSet: 'micro (16)', typicalUse: 'Badge delete icon', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-ICON-SM', size: 'sm', sizeClass: 'size-4', cssVar: '--icon-size-sm', value: '1rem (16px)', solidSet: 'micro (16)', typicalUse: 'Inline / small icons', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-ICON-MD', size: 'md', sizeClass: 'size-5', cssVar: '--icon-size-md', value: '1.25rem (20px)', solidSet: 'mini (20)', typicalUse: 'Default: nav item, button, section header', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-ICON-LG', size: 'lg', sizeClass: 'size-6', cssVar: '--icon-size-lg', value: '1.5rem (24px)', solidSet: 'solid (24)', typicalUse: 'Sidebar/topbar toggles', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-ICON-XL', size: 'xl', sizeClass: 'size-7', cssVar: '--icon-size-xl', value: '1.75rem (28px)', solidSet: 'solid (24)', typicalUse: 'Large / empty-state contexts (INFERRED)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
  { tokenId: 'TOKEN-ICON-2XL', size: '2xl', sizeClass: 'size-8', cssVar: '--icon-size-2xl', value: '2rem (32px)', solidSet: 'solid (24)', typicalUse: 'Large / empty-state contexts (INFERRED)', confidence: 'VERIFIED — SOURCE CONFIRMED' },
] as const;

export const TOKEN_SUMMARY_COUNTS = {
  colorRampOkLchValues:
    GRAY_ZINC_RAMP.length +
    AMBER_RAMP.length +
    BLUE_RAMP.length +
    DANGER_RED_RAMP.length +
    SUCCESS_GREEN_RAMP.length, // 55 OKLCH values
  semanticRoleTokens: SEMANTIC_ROLE_TOKENS.length, // 18
  fontTokens: 3, // TOKEN-FONT-FAMILY, TOKEN-FONT-MONO, TOKEN-FONT-SERIF
  typographyRoleTokens: TYPOGRAPHY_TOKENS.length, // 21
  spacingAndShellTokens: SPACING_TOKENS.length, // 13
  radiusTokens: RADIUS_TOKENS.length, // 6
  borderTokens: BORDER_TOKENS.length, // 10
  shadowTokens: SHADOW_TOKENS.length, // 5
  zIndexTokens: Z_INDEX_TOKENS.length, // 6
  motionTokens: MOTION_TOKENS.length, // 8
  breakpointTokens: BREAKPOINT_TOKENS.length, // 5
  iconSizeTokens: ICON_SIZE_TOKENS.length, // 6
  miscTokens: 2, // TOKEN-OPACITY-DISABLED, TOKEN-DEFAULT-THEME-MODE
} as const;
