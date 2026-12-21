/**
 * Phase 3 — Infolists Gallery (/gallery/infolists)
 *
 * Role 3 — Component Engineer
 * Validates InfolistOverview runtime (EntryShell / Infolist) + all 8 entry specs
 * (INFO-001 through INFO-009) across both themes (Demo Blue/Albert Sans &
 * Production Amber/Inter), light/dark modes, and LTR/RTL.
 *
 * Tokens only — zero hard-coded hex values.
 */

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  ButtonGroup,
  Link,
  Section,
} from '../components/primitives';
import {
  CodeEntry,
  ColorEntry,
  IconEntry,
  ImageEntry,
  Infolist,
  KeyValueEntry,
  RepeatableEntry,
  TextEntry,
  ViewEntry,
  type RepeatableEntryTableColumn,
} from '../components/infolists';
import { Toggle } from '../components/forms';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

function makeAvatarDataUri(initials: string, hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="hsl(${hue} 70% 45%)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="sans-serif" font-size="34" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SAMPLE_AVATARS = [
  makeAvatarDataUri('AL', 217),
  makeAvatarDataUri('GH', 158),
  makeAvatarDataUri('MH', 38),
  makeAvatarDataUri('LT', 348),
  makeAvatarDataUri('TO', 262),
];

const FALLBACK_AVATAR = makeAvatarDataUri('NA', 220);

interface LineItem {
  id: string;
  sku: string;
  product: string;
  qty: number;
  unitPrice: number;
}

const SAMPLE_LINE_ITEMS: LineItem[] = [
  { id: 'li-1', sku: 'FIL-101', product: 'Filament Design Tokens', qty: 2, unitPrice: 120 },
  { id: 'li-2', sku: 'FIL-204', product: 'Schema Runtime Pack', qty: 1, unitPrice: 340 },
  { id: 'li-3', sku: 'FIL-309', product: 'Infolist Entry Suite', qty: 3, unitPrice: 85 },
];

const REPEATABLE_COLUMNS: RepeatableEntryTableColumn[] = [
  { key: 'sku', label: 'SKU' },
  { key: 'product', label: 'Product' },
  { key: 'qty', label: 'Qty' },
  { key: 'unitPrice', label: 'Unit Price' },
];

const SAMPLE_JSON_PAYLOAD = {
  panel: 'demo',
  primary: 'blue',
  font: 'Albert Sans',
  features: {
    topbar: false,
    spa: true,
    databaseNotifications: true,
    globalSearch: 'Cmd+K',
  },
  counts: {
    primitives: 28,
    schemas: 24,
    forms: 33,
    infolists: 9,
  },
};

const SAMPLE_SQL = `-- Fetch active workspace records
SELECT id, name, status, total
FROM orders
WHERE status = 'shipped'
ORDER BY created_at DESC
LIMIT 10;`;

const SAMPLE_KEY_VALUES: Record<string, unknown> = {
  environment: 'production',
  commit_filament: '5a081a5e',
  commit_demo: 'c2e48081',
  primary_override: 'blue',
  flags: { spa: true, topbar: false },
  long_token_wrap_check: 'fi_live_demo_very_long_identifier_without_spaces_that_should_wrap_anywhere',
};

export function InfolistsGalleryPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');
  const [inlineMode, setInlineMode] = useState(false);

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    applyThemeMode(themeMode);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(dir);
  }, [dir]);

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      {/* Gallery Header */}
      <header className="sticky top-0 z-20 border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 3 · Infolists (9/9)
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
                /gallery/tokens
              </Link>
              <Link
                href="/gallery"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery');
                }}
              >
                /gallery (Primitives 28/28)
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
                /gallery/schemas (24/24)
              </Link>
              <Link
                href="/gallery/forms"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/forms');
                }}
              >
                /gallery/forms (33/33)
              </Link>
              <Link
                href="/gallery/notifications"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/notifications');
                }}
              >
                /gallery/notifications (7/7)
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Component Gallery — Infolists (9/9)
            </h1>
            <p className="text-sm text-fi-muted">
              InfolistOverview runtime (EntryShell/Infolist) + TextEntry, IconEntry, ImageEntry,
              ColorEntry, CodeEntry, KeyValueEntry, RepeatableEntry, ViewEntry across both themes,
              light/dark, and RTL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonGroup>
              <Button
                size="sm"
                color={themeVariant === 'demo' ? 'primary' : 'gray'}
                pressed={themeVariant === 'demo'}
                onClick={() => setThemeVariant('demo')}
              >
                Demo (Blue)
              </Button>
              <Button
                size="sm"
                color={themeVariant === 'production' ? 'primary' : 'gray'}
                pressed={themeVariant === 'production'}
                onClick={() => setThemeVariant('production')}
              >
                Prod (Amber)
              </Button>
            </ButtonGroup>

            <ButtonGroup>
              <Button
                size="sm"
                color={themeMode === 'light' ? 'primary' : 'gray'}
                pressed={themeMode === 'light'}
                onClick={() => setThemeMode('light')}
              >
                Light
              </Button>
              <Button
                size="sm"
                color={themeMode === 'dark' ? 'primary' : 'gray'}
                pressed={themeMode === 'dark'}
                onClick={() => setThemeMode('dark')}
              >
                Dark
              </Button>
            </ButtonGroup>

            <ButtonGroup>
              <Button
                size="sm"
                color={dir === 'ltr' ? 'primary' : 'gray'}
                pressed={dir === 'ltr'}
                onClick={() => setDir('ltr')}
              >
                LTR
              </Button>
              <Button
                size="sm"
                color={dir === 'rtl' ? 'primary' : 'gray'}
                pressed={dir === 'rtl'}
                onClick={() => setDir('rtl')}
              >
                RTL
              </Button>
            </ButtonGroup>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 md:px-6 lg:px-8">
        {/* Global Inline Label Toggle */}
        <Section
          heading="Infolist Overview Runtime — INFO-001"
          description="Shared EntryShell supporting stacked (default) and inline (>= sm 3-column grid: label 1 col, content spans 2, gap-x-4) layouts, hints, helperText, slots, and empty placeholders."
          contained
        >
          <div className="mb-4">
            <Toggle
              name="infolist_inline_toggle"
              label="Inline label layout (>= sm)"
              checked={inlineMode}
              onChange={setInlineMode}
              inlineLabel
            />
          </div>
          <Infolist columns={{ default: 1, lg: 2 }}>
            <TextEntry
              name="order_number"
              label="Order number"
              value="ORD-2026-0042"
              copyable
              hint="Click to copy"
              hintIcon="o-clipboard-document"
              helperText="Uses cursor-pointer and focus-visible primary ring."
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="customer_notes"
              label="Null / empty placeholder"
              value={null}
              placeholder="No notes recorded"
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="total_amount"
              label="Total (tabular-nums)"
              value={12490.5}
              numeric
              size="lg"
              weight="semibold"
              format={(v) =>
                new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                  Number(v)
                )
              }
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="actions_slot"
              label="With label/content slots & actions"
              value="Published"
              badge
              color="success"
              inlineLabel={inlineMode}
              actions={
                <Button size="xs" color="gray" onClick={() => onNavigate('/gallery/forms')}>
                  Edit
                </Button>
              }
            />
          </Infolist>
        </Section>

        {/* 2. TextEntry — INFO-002 */}
        <Section
          heading="TextEntry — INFO-002"
          description="Scalar/array text, badges, bulleted list, line breaks, limitList + expandableLimitedList, sizes xs–lg, icons, links, copyable, prose, and lineClamp."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <TextEntry
              name="status"
              label="Badge status"
              value="Processing"
              badge
              color="warning"
              icon="o-clock"
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="tags"
              label="Badge list (limitList=3, expandable)"
              value={['filament', 'react', 'tokens', 'infolists', 'rtl', 'dark-mode']}
              badge
              color="info"
              limitList={3}
              expandableLimitedList
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="features_bulleted"
              label="Bulleted list"
              value={['Zero hard-coded hex values', 'Heroicons via @heroicons/react', 'Tokens only']}
              bulleted
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="lines_limited"
              label="Line breaks (static limitList=2)"
              value={['First address line', 'Suite 400', 'Amsterdam', 'Netherlands']}
              listWithLineBreaks
              limitList={2}
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="docs_link"
              label="External link"
              value="filamentphp.com/docs"
              href="https://filamentphp.com"
              openUrlInNewTab
              color="primary"
              icon="o-arrow-top-right-on-square"
              iconPosition="after"
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="copy_secret"
              label="Copyable API key"
              value="fi_live_demo_9981_readonly"
              fontFamily="mono"
              copyable
              copyMessage="Copied key"
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="size_scale"
              label="Large size + semantic color"
              value="Enterprise Plan"
              size="lg"
              weight="bold"
              color="success"
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="clamped_copy"
              label="Line clamp (2 lines)"
              value="This is a deliberately long description demonstrating CSS line clamping via the --line-clamp custom property without overflowing narrow infolist columns in LTR or RTL layouts."
              lineClamp={2}
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="prose_body"
              label="Prose mode (safe React blocks)"
              value={'## Summary\n\nRendered strictly as React elements with zero raw HTML injection.\n\n> Supports headings, paragraphs, and blockquotes.'}
              prose
              inlineLabel={inlineMode}
            />
            <TextEntry
              name="empty_text"
              label="Empty array state"
              value={[]}
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>

        {/* 3. IconEntry — INFO-003 */}
        <Section
          heading="IconEntry — INFO-003"
          description="Boolean true/false icon states, custom value icon mapping, IconSize variants, vertical line breaks, link wrapper, and null placeholder."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <IconEntry
              name="is_active"
              label="Boolean (true)"
              value={true}
              boolean
              inlineLabel={inlineMode}
            />
            <IconEntry
              name="is_archived"
              label="Boolean (false)"
              value={false}
              boolean
              inlineLabel={inlineMode}
            />
            <IconEntry
              name="custom_icons"
              label="Custom icon/color mapping"
              value={['shipped', 'verified', 'flagged']}
              iconForValue={(v) =>
                v === 'shipped'
                  ? 'o-truck'
                  : v === 'verified'
                    ? 'o-shield-check'
                    : 'o-flag'
              }
              colorForValue={(v) =>
                v === 'shipped'
                  ? 'info'
                  : v === 'verified'
                    ? 'success'
                    : 'danger'
              }
              inlineLabel={inlineMode}
            />
            <IconEntry
              name="vertical_icons"
              label="listWithLineBreaks (sm)"
              value={['o-check-circle', 'o-star', 'o-bell']}
              size="sm"
              listWithLineBreaks
              colorForValue={() => 'primary'}
              inlineLabel={inlineMode}
            />
            <IconEntry
              name="linked_icon"
              label="Wrapped in link"
              value="o-arrow-top-right-on-square"
              colorForValue={() => 'primary'}
              href="https://filamentphp.com"
              openUrlInNewTab
              inlineLabel={inlineMode}
            />
            <IconEntry
              name="null_icon"
              label="Null state (placeholder)"
              value={null}
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>

        {/* 4. ImageEntry — INFO-004 */}
        <Section
          heading="ImageEntry — INFO-004"
          description="Single/array images, circular & square shapes, stacked overlapping group with white/dark rings (0–8), limit overflow '+N', and defaultImageUrl/empty fallback."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <ImageEntry
              name="avatar_single"
              label="Circular avatar (4rem)"
              src={SAMPLE_AVATARS[0]}
              alt="Ada Lovelace"
              circular
              size="4rem"
              inlineLabel={inlineMode}
            />
            <ImageEntry
              name="square_thumb"
              label="Square thumbnail"
              src={SAMPLE_AVATARS[1]}
              alt="Grace Hopper"
              square
              width="4rem"
              height="4rem"
              inlineLabel={inlineMode}
            />
            <ImageEntry
              name="team_stacked"
              label="Stacked avatars (limit=3, overlap=2, ring=2)"
              src={SAMPLE_AVATARS}
              alt={(_src, idx) => `Team member ${idx + 1}`}
              circular
              stacked
              overlap={2}
              ring={2}
              limit={3}
              limitedRemainingText
              size="2.5rem"
              inlineLabel={inlineMode}
            />
            <ImageEntry
              name="gallery_empty"
              label="Empty with defaultImageUrl"
              src={null}
              defaultImageUrl={FALLBACK_AVATAR}
              alt="Default placeholder"
              circular
              size="2.5rem"
              inlineLabel={inlineMode}
            />
            <ImageEntry
              name="gallery_placeholder"
              label="Null state (no defaultImageUrl)"
              src={null}
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>

        {/* 5. ColorEntry — INFO-005 */}
        <Section
          heading="ColorEntry — INFO-005"
          description="24x24px rounded-md swatches with ring-1, wrapping list, copyable click feedback (cursor-pointer + primary focus ring), and empty placeholder."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <ColorEntry
              name="brand_primary"
              label="Single copyable swatch"
              value="hsl(217, 91%, 60%)"
              copyable
              helperText="Click swatch to copy CSS color string."
              inlineLabel={inlineMode}
            />
            <ColorEntry
              name="palette"
              label="Palette array (copyable, wrapped)"
              value={[
                'hsl(217, 91%, 60%)',
                'hsl(38, 92%, 50%)',
                'hsl(158, 64%, 52%)',
                'hsl(348, 83%, 58%)',
                'hsl(262, 83%, 58%)',
                'hsl(220, 9%, 46%)',
              ]}
              copyable
              inlineLabel={inlineMode}
            />
            <ColorEntry
              name="readonly_color"
              label="Non-copyable swatch"
              value="hsl(158, 64%, 52%)"
              inlineLabel={inlineMode}
            />
            <ColorEntry
              name="empty_color"
              label="Empty / null state"
              value={null}
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>

        {/* 6. CodeEntry — INFO-006 */}
        <Section
          heading="CodeEntry — INFO-006"
          description="Rounded-lg px-4 py-3 code block with light/dark token syntax highlighting (zero raw HTML injection), horizontal overflow scroll, and copyable wrapper."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <CodeEntry
              name="payload"
              label="JSON object (copyable)"
              code={SAMPLE_JSON_PAYLOAD}
              language="json"
              copyable
              helperText="Exact Phiki/Shiki monospace size & theme parity are TODO-VERIFY per spec §5 & §10."
              inlineLabel={inlineMode}
            />
            <div className="grid gap-6">
              <CodeEntry
                name="query"
                label="SQL query"
                code={SAMPLE_SQL}
                language="sql"
                copyable
                inlineLabel={inlineMode}
              />
              <CodeEntry
                name="empty_code"
                label="Empty / null code"
                code={null}
                inlineLabel={inlineMode}
              />
            </div>
          </Infolist>
        </Section>

        {/* 7. KeyValueEntry — INFO-007 */}
        <Section
          heading="KeyValueEntry — INFO-007"
          description="Two-column monospace key/value table with vertical dividers, wrap-anywhere long tokens, nested JSON formatting, and custom emptyMessage."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <KeyValueEntry
              name="meta"
              label="Panel metadata"
              data={SAMPLE_KEY_VALUES}
              keyLabel="Attribute"
              valueLabel="Value"
              inlineLabel={inlineMode}
            />
            <KeyValueEntry
              name="empty_meta"
              label="Empty metadata"
              data={{}}
              keyLabel="Key"
              valueLabel="Value"
              emptyMessage="No metadata attributes recorded."
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>

        {/* 8. RepeatableEntry — INFO-008 */}
        <Section
          heading="RepeatableEntry — INFO-008"
          description="Contained cards, plain list, and responsive container-query table mode (@xl: stacked mobile cards below, desktop table with hidden entry labels above)."
          contained
        >
          <div className="grid gap-8">
            <RepeatableEntry<LineItem>
              name="items_table"
              label="Table mode (responsive @xl container query)"
              items={SAMPLE_LINE_ITEMS}
              tableColumns={REPEATABLE_COLUMNS}
              renderTableCell={(item, _idx, col) => {
                if (col.key === 'sku') return <Badge color="gray" size="sm">{item.sku}</Badge>;
                if (col.key === 'unitPrice') {
                  return <span className="fi-numeric">${item.unitPrice.toFixed(2)}</span>;
                }
                return String(item[col.key as keyof LineItem]);
              }}
              renderItem={(item) => (
                <Infolist columns={2} dense>
                  <TextEntry label="SKU" value={item.sku} badge color="gray" />
                  <TextEntry label="Product" value={item.product} />
                  <TextEntry label="Qty" value={item.qty} numeric />
                  <TextEntry
                    label="Unit Price"
                    value={`$${item.unitPrice.toFixed(2)}`}
                    numeric
                  />
                </Infolist>
              )}
              inlineLabel={inlineMode}
            />

            <Infolist columns={{ default: 1, lg: 2 }}>
              <RepeatableEntry<LineItem>
                name="items_contained"
                label="Contained cards"
                items={SAMPLE_LINE_ITEMS.slice(0, 2)}
                contained
                renderItem={(item) => (
                  <Infolist columns={2} dense>
                    <TextEntry label="Product" value={item.product} weight="medium" />
                    <TextEntry label="SKU" value={item.sku} fontFamily="mono" />
                  </Infolist>
                )}
                inlineLabel={inlineMode}
              />
              <RepeatableEntry<LineItem>
                name="items_empty"
                label="Empty items (placeholder)"
                items={[]}
                placeholder="No line items attached."
                renderItem={() => null}
                inlineLabel={inlineMode}
              />
            </Infolist>
          </div>
        </Section>

        {/* 9. ViewEntry — INFO-009 */}
        <Section
          heading="ViewEntry — INFO-009"
          description="Escape-hatch custom view slot inside EntryShell accepting children, render, or component with viewData, plus Callout fallback when omitted."
          contained
        >
          <Infolist columns={{ default: 1, lg: 2 }}>
            <ViewEntry<number>
              name="progress_summary"
              label="Custom render-prop ViewEntry"
              value={78}
              viewData={{ milestone: 'Phase 3 · Infolists' }}
              inlineLabel={inlineMode}
              render={({ value, viewData }) => (
                <div className="flex flex-col gap-2 rounded-lg border border-fi-border bg-fi-body p-3">
                  <div className="flex items-center justify-between text-xs font-medium text-fi-text">
                    <span>{String(viewData.milestone)}</span>
                    <span className="fi-numeric">{value}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-fi-surface">
                    <div
                      className="h-full rounded-full bg-primary-600"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              )}
            />
            <ViewEntry
              name="fallback_view"
              label="Omitted view slot (Callout fallback)"
              inlineLabel={inlineMode}
            />
          </Infolist>
        </Section>
      </main>
    </div>
  );
}
