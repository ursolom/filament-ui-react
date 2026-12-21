/**
 * Phase 3 — Schemas Complete Gallery (/gallery/schemas)
 *
 * Role 3 — Component Engineer
 * Validates SCHEMA-OVERVIEW runtime and all 23 Phase 3 schema components (Batches 1 & 2)
 * in documented variants, states, both themes (Demo Blue/Albert Sans & Production Amber/Inter),
 * light/dark modes, and LTR/RTL.
 *
 * Uses Phase 2 primitives only — zero form fields, tables engine, layout shell, or Demo screens yet.
 */

import { lazy, useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Callout,
  Icon,
  Input,
  InputCheckbox,
  InputSelect,
  InputWrapper,
  Link,
} from '../components/primitives';
import {
  Actions,
  Callout as SchemaCallout,
  EmbeddedSchema,
  EmbeddedTable,
  EmptyState as SchemaEmptyState,
  Fieldset,
  Flex,
  FlexItem,
  Form,
  FusedGroup,
  Grid,
  GridCol,
  Group,
  Html as SchemaHtml,
  Icon as SchemaIcon,
  Image as SchemaImage,
  JsComponent,
  Livewire,
  RenderHook,
  RenderHookRegistryProvider,
  Schema,
  SchemaRegistryProvider,
  Section,
  TableRegistryProvider,
  Tabs,
  Text,
  UnorderedList,
  useSchema,
  View as SchemaView,
  ViewRegistryProvider,
  Wizard,
  type JsComponentRendererProps,
  type SchemaState,
  type SchemaViewData,
} from '../components/schemas';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

const SAMPLE_AVATAR =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="oklch(0.546 0.245 262.881)"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13.255 10.745-24 24-24s24 10.745 24 24" fill="white" opacity="0.9"/></svg>'
  );

function GalleryBox({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
      <div className="text-xs font-semibold text-fi-text">{title}</div>
      {subtitle && <div className="text-xs text-fi-muted">{subtitle}</div>}
      {children}
    </div>
  );
}

function SchemaRuntimeInspector() {
  const { utilities, statePath, disabled } = useSchema();
  const showDetails = utilities.get.boolean('showDetails');
  const country = utilities.get.string('country');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex items-center gap-x-2 text-sm text-fi-text">
          <InputCheckbox
            checked={showDetails}
            disabled={disabled}
            onChange={(e) => utilities.set('showDetails', e.target.checked)}
          />
          <span>Show conditional block (Get/Set)</span>
        </label>
        <div className="w-48">
          <InputWrapper disabled={disabled}>
            <InputSelect
              value={country}
              disabled={disabled}
              onChange={(e) => utilities.set('country', e.target.value)}
            >
              <option value="">Select country…</option>
              <option value="US">United States</option>
              <option value="NL">Netherlands</option>
              <option value="DE">Germany</option>
            </InputSelect>
          </InputWrapper>
        </div>
      </div>

      <div className="rounded-lg bg-fi-body p-3 font-mono text-xs text-fi-muted ring-1 ring-fi-ring-surface">
        statePath: &quot;{statePath || '(root)'}&quot; · disabled:{' '}
        {String(disabled)} · filled(&apos;country&apos;):{' '}
        {String(utilities.get.filled('country'))}
      </div>
    </div>
  );
}

function ConditionalCountryNotice() {
  const { utilities } = useSchema();
  return (
    <Text
      content={`Shipping rules loaded for ${utilities.get.string('country')}`}
      icon="o-truck"
      color="success"
      visible={({ get }) => get.filled('country')}
    />
  );
}

function ConditionalDetailsCallout() {
  const { utilities } = useSchema();
  if (!utilities.get.boolean('showDetails')) {
    return null;
  }
  return (
    <Callout
      color="info"
      icon="o-information-circle"
      heading="Visible via Get utility"
      description="This block is rendered reactively from the single Schema state object."
    />
  );
}

function RelationshipStateReadout() {
  const { statePath, utilities } = useSchema();
  return (
    <div className="rounded-lg bg-fi-body p-3 font-mono text-xs text-fi-muted ring-1 ring-fi-ring-surface">
      Inherited statePath: <span className="text-fi-text">{statePath}</span> ·
      street: &quot;{utilities.get.string('street')}&quot;
    </div>
  );
}

function GalleryCard({
  specId,
  title,
  description,
  children,
}: {
  specId: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
      <div className="border-b border-fi-border px-6 py-4">
        <h2 className="text-base font-semibold text-fi-text">
          {title} — <span className="font-mono text-sm">{specId}</span>
        </h2>
        <p className="text-sm text-fi-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-6 p-6">{children}</div>
    </section>
  );
}

export function SchemasGalleryPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' ? readStoredThemeMode() : 'system'
  );
  const [direction, setDirection] = useState<TextDirection>('ltr');

  // SchemaOverview state
  const [runtimeState, setRuntimeState] = useState<SchemaState>({
    showDetails: true,
    country: 'NL',
    address: { street: 'Keizersgracht 123' },
  });
  const [runtimeDisabled, setRuntimeDisabled] = useState(false);
  const [runtimeLoading, setRuntimeLoading] = useState(false);
  const [runtimeError, setRuntimeError] = useState(false);

  // Group state
  const [groupDisabled, setGroupDisabled] = useState(false);
  const [groupHidden, setGroupHidden] = useState(false);

  // Wizard state
  const [wizardSkippable, setWizardSkippable] = useState(false);
  const [wizardHideHeader, setWizardHideHeader] = useState(false);
  const [wizardContained, setWizardContained] = useState(true);
  const [wizardStep2Valid, setWizardStep2Valid] = useState(true);
  const [wizardValidationMsg, setWizardValidationMsg] = useState<string | null>(null);
  const [wizardSubmitMsg, setWizardSubmitMsg] = useState<string | null>(null);

  // Form state
  const [formDense, setFormDense] = useState(false);
  const [formSubmitCount, setFormSubmitCount] = useState(0);
  const [formEmail, setFormEmail] = useState('orders@filamentphp.com');

  // Actions state
  const [showStickyBar, setShowStickyBar] = useState(false);

  // FusedGroup state
  const [fusedAmount, setFusedAmount] = useState('129.00');
  const [fusedCurrency, setFusedCurrency] = useState('USD');
  const [fusedInvalid, setFusedInvalid] = useState(false);

  // Batch 2 interactive states
  const [schemaCalloutDismissed, setSchemaCalloutDismissed] = useState(false);
  const [showUnknownEmbeddedSchema, setShowUnknownEmbeddedSchema] = useState(false);
  const [renderHookScope, setRenderHookScope] = useState<'shop' | 'blog' | 'none'>('shop');
  const [jsMode, setJsMode] = useState<'ready' | 'loading' | 'error' | 'throw'>('ready');
  const [jsCounter, setJsCounter] = useState(3);
  const [livewireKey, setLivewireKey] = useState(1);

  const LazyDemoWidget = useMemo(
    () =>
      lazy(async () => {
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        return {
          default: function LazyLoadedContent(props: Record<string, unknown>) {
            return (
              <GalleryBox
                title="Lazy-loaded mounted component"
                subtitle={`data.orderId = ${String(props.orderId ?? '—')}`}
              />
            );
          },
        };
      }),
    [livewireKey]
  );

  function DemoJsWidget({ config, value, onChange }: JsComponentRendererProps) {
    const label = (config as { label?: string } | undefined)?.label ?? 'Widget';
    const current = typeof value === 'number' ? value : 0;
    return (
      <div className="flex items-center justify-between rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
        <span className="text-sm font-medium text-fi-text">
          {label}: <span className="font-mono">{current}</span>
        </span>
        <Button size="xs" color="primary" onClick={() => onChange?.(current + 1)}>
          Increment
        </Button>
      </div>
    );
  }

  function BrokenJsWidget(): React.ReactNode {
    throw new Error('Simulated renderer exception caught by ErrorBoundary.');
  }

  function DemoTableStub({ data }: { data?: Record<string, unknown> }) {
    return (
      <div className="rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface">
        <div className="text-sm font-medium text-fi-text">
          EmbeddedTable Mount Point (stub — tables engine pending)
        </div>
        <div className="mt-1 font-mono text-xs text-fi-muted">
          data = {JSON.stringify(data ?? {})}
        </div>
      </div>
    );
  }

  function CustomSchemaView({ state, operation, data }: SchemaViewData) {
    return (
      <div className="rounded-lg bg-fi-body p-3 text-xs ring-1 ring-fi-ring-surface">
        <div className="font-semibold text-fi-text">Custom SchemaView component</div>
        <div className="font-mono text-fi-muted">
          operation: {operation ?? 'edit'} · country: {String(state.country ?? '—')} · extra: {JSON.stringify(data ?? {})}
        </div>
      </div>
    );
  }

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    applyThemeMode(themeMode, true);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(direction);
  }, [direction]);

  const overflowDemoTabs = [
    { id: 'overview', label: 'Overview', icon: 'o-home', content: <Text content="Overview panel content." /> },
    { id: 'details', label: 'Details', icon: 'o-document-text', badge: 4, content: <Text content="Details panel content." /> },
    { id: 'pricing', label: 'Pricing', icon: 'o-banknotes', content: <Text content="Pricing panel content." /> },
    { id: 'inventory', label: 'Inventory', icon: 'o-cube', badge: 12, badgeColor: 'success' as const, content: <Text content="Inventory panel content." /> },
    { id: 'shipping', label: 'Shipping', icon: 'o-truck', content: <Text content="Shipping panel content." /> },
    { id: 'seo', label: 'SEO & Meta', icon: 'o-magnifying-glass', badgeLoading: true, content: <Text content="SEO panel with deferred badge placeholder." /> },
    { id: 'history', label: 'Audit Log', icon: 'o-clock', content: <Text content="Audit log panel content." /> },
  ];

  const wizardSteps = [
    {
      id: 'customer',
      label: 'Customer',
      description: 'Account & contact info',
      icon: 'o-user',
      columns: { default: 1, md: 2 },
      content: (
        <>
          <GalleryBox title="Name" subtitle="Preserved across step changes" />
          <GalleryBox title="Email" subtitle="Single schema state tree" />
        </>
      ),
    },
    {
      id: 'payment',
      label: 'Payment',
      description: 'Validation-gated step',
      icon: 'o-credit-card',
      validate: async () => {
        setWizardValidationMsg(null);
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        if (!wizardStep2Valid) {
          setWizardValidationMsg('Step 2 validation failed — check the box below to advance.');
          return false;
        }
        return true;
      },
      content: (
        <div className="flex flex-col gap-3">
          <label className="inline-flex items-center gap-x-2 text-sm text-fi-text">
            <InputCheckbox
              checked={wizardStep2Valid}
              onChange={(e) => {
                setWizardStep2Valid(e.target.checked);
                if (e.target.checked) setWizardValidationMsg(null);
              }}
            />
            <span>Allow Step 2 validation to pass</span>
          </label>
          {wizardValidationMsg && (
            <Callout color="danger" icon="o-exclamation-circle" heading={wizardValidationMsg} />
          )}
        </div>
      ),
    },
    {
      id: 'review',
      label: 'Review',
      description: 'Confirm and submit',
      icon: 'o-check-circle',
      content: (
        <Callout
          color="success"
          icon="o-check-circle"
          heading="Ready to submit"
          description="Previous never validates; Submit triggers onSubmit on the final step."
        />
      ),
    },
  ];

  return (
    <div className="min-h-dvh bg-fi-body text-fi-text">
      <header className="border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 3 · Schemas Complete (24/24)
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
                href="/gallery/forms"
                color="primary"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/forms');
                }}
              >
                /gallery/forms (Batch 1)
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Component Gallery — Schemas (Complete 24/24)
            </h1>
            <p className="text-sm text-fi-muted">
              SCHEMA-OVERVIEW runtime + Batches 1 &amp; 2 (all 23 schema components)
              across both themes, light/dark, and RTL.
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
                  { mode: 'system', icon: 'o-computer-desktop', label: 'System color mode' },
                ] as const
              ).map(({ mode, icon, label }) => (
                <button
                  key={mode}
                  type="button"
                  aria-label={label}
                  aria-pressed={themeMode === mode}
                  onClick={() => setThemeMode(mode)}
                  className={`rounded-md p-1.5 transition duration-75 ${
                    themeMode === mode
                      ? 'bg-fi-surface text-primary-600 shadow-xs ring-1 ring-fi-ring-surface dark:text-primary-400'
                      : 'text-fi-muted hover:text-fi-text'
                  }`}
                >
                  <Icon name={icon} size="sm" />
                </button>
              ))}
            </div>

            <Button
              size="sm"
              color="gray"
              outlined
              onClick={() => setDirection((d) => (d === 'ltr' ? 'rtl' : 'ltr'))}
            >
              {direction.toUpperCase()}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-6 lg:px-8">
        {/* 1. SchemaOverview Runtime */}
        <GalleryCard
          specId="SCHEMA-OVERVIEW"
          title="Schema Runtime Contract"
          description="Single state object, typed Get/Set utilities, visibility closures, disabled propagation, loading & error states."
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={runtimeDisabled}
                onChange={(e) => setRuntimeDisabled(e.target.checked)}
              />
              <span>disabled</span>
            </label>
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={runtimeLoading}
                onChange={(e) => setRuntimeLoading(e.target.checked)}
              />
              <span>loading</span>
            </label>
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={runtimeError}
                onChange={(e) => setRuntimeError(e.target.checked)}
              />
              <span>loadingError</span>
            </label>
          </div>

          <Schema
            statePath="data"
            state={runtimeState}
            onStateChange={setRuntimeState}
            disabled={runtimeDisabled}
            loading={runtimeLoading}
            loadingError={
              runtimeError ? 'Failed to load schema state.' : undefined
            }
          >
            <SchemaRuntimeInspector />
            <ConditionalCountryNotice />
            <ConditionalDetailsCallout />
          </Schema>
        </GalleryCard>

        {/* 2. Grid — SCHEMA-001-001 */}
        <GalleryCard
          specId="SCHEMA-001-001"
          title="Grid"
          description="Integer columns apply at lg only (Grid default 2 = 1 column below lg, 2 at lg+), 24px gap (dense 12px), viewport & @container breakpoints, columnSpan/columnStart/columnOrder, hidden spans, and multi-column direction='col'."
        >
          <Text content="Integer columns={3} — 1 column below lg, 3 columns at lg+; scalar columnSpan={2} / columnStart also apply at lg only" weight="medium" color="neutral" />
          <Grid columns={3}>
            <GridCol columnSpan={2}>
              <GalleryBox title="Span 2 at lg" subtitle="columnSpan={2} (default: 1, lg: 2)" />
            </GridCol>
            <GridCol>
              <GalleryBox title="Col" subtitle="1 column below lg" />
            </GridCol>
            <GridCol columnSpan={{ default: 'hidden', lg: 1 }}>
              <GalleryBox title="Hidden below lg" subtitle="columnSpan default: 'hidden', lg: 1" />
            </GridCol>
            <GridCol columnStart={2}>
              <GalleryBox title="Start 2 at lg" subtitle="columnStart={2} (lg only)" />
            </GridCol>
            <GridCol columnSpanFull>
              <GalleryBox title="Full-width row" subtitle="columnSpanFull (default: 'full')" />
            </GridCol>
          </Grid>

          <Text content="Responsive viewport grid (default: 1, sm: 2, lg: 4)" weight="medium" color="neutral" />
          <Grid columns={{ default: 1, sm: 2, lg: 4 }}>
            <GridCol columnSpan={{ default: 1, sm: 2 }}>
              <GalleryBox title="Col A" subtitle="columnSpan: default 1, sm 2" />
            </GridCol>
            <GridCol columnOrder={{ default: 2, lg: 1 }}>
              <GalleryBox title="Col B" subtitle="columnOrder: lg 1" />
            </GridCol>
            <GridCol columnOrder={{ default: 1, lg: 2 }}>
              <GalleryBox title="Col C" subtitle="columnOrder: lg 2" />
            </GridCol>
            <GridCol columnSpanFull>
              <GalleryBox title="Full-width row" subtitle="columnSpanFull" />
            </GridCol>
          </Grid>

          <Text content="Container-query grid (default: 1, @sm: 2, @2xl: 3) — compare narrow vs wide" weight="medium" color="neutral" />
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="w-full max-w-sm rounded-lg border border-dashed border-fi-border p-3">
              <Grid columns={{ default: 1, '@sm': 2, '@2xl': 3 }} dense>
                <GalleryBox title="1" subtitle="Narrow container" />
                <GalleryBox title="2" subtitle="Dense gap (12px)" />
                <GalleryBox title="3" subtitle="Container query" />
              </Grid>
            </div>
            <div className="min-w-0 flex-1 rounded-lg border border-dashed border-fi-border p-3">
              <Grid columns={{ default: 1, '@sm': 2, '@2xl': 3 }} dense>
                <GalleryBox title="1" subtitle="Wide container" />
                <GalleryBox title="2" subtitle="Responds to parent" />
                <GalleryBox title="3" subtitle="Zero JS measure" />
              </Grid>
            </div>
          </div>

          <Text content="Multi-column direction='col' (3 columns)" weight="medium" color="neutral" />
          <Grid columns={{ default: 1, md: 3 }} direction="col">
            <GridCol><GalleryBox title="Card 1" subtitle="break-inside: avoid" /></GridCol>
            <GridCol><GalleryBox title="Card 2" subtitle="CSS multi-column" /></GridCol>
            <GridCol><GalleryBox title="Card 3" subtitle="Masonry flow" /></GridCol>
          </Grid>
        </GalleryCard>

        {/* 3. Group — SCHEMA-003-001 */}
        <GalleryCard
          specId="SCHEMA-003-001"
          title="Group"
          description="Transparent config-inheriting container propagating disabled, visibility, columns, and relationship statePath."
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={groupDisabled}
                onChange={(e) => setGroupDisabled(e.target.checked)}
              />
              <span>Disable group</span>
            </label>
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={groupHidden}
                onChange={(e) => setGroupHidden(e.target.checked)}
              />
              <span>Hide group</span>
            </label>
          </div>
          <Schema state={runtimeState} onStateChange={setRuntimeState}>
            <Group
              relationship="address"
              columns={{ default: 1, md: 2 }}
              disabled={groupDisabled}
              hidden={groupHidden}
            >
              <RelationshipStateReadout />
              <div className="flex items-center gap-2">
                <Button size="sm" disabled={groupDisabled}>
                  Save address
                </Button>
                <Badge color="gray">Zero chrome wrapper</Badge>
              </div>
            </Group>
          </Schema>
        </GalleryCard>

        {/* 4. Flex — SCHEMA-002-001 */}
        <GalleryCard
          specId="SCHEMA-002-001"
          title="Flex"
          description="Stacks vertically below from-breakpoint, horizontal row at/above, with alignment, verticalAlignment, dense gap, and growable items."
        >
          <Flex from="md" verticalAlignment="center">
            <FlexItem>
              <Avatar src={SAMPLE_AVATAR} alt="Author" size="lg" />
            </FlexItem>
            <FlexItem growable>
              <GalleryBox title="Growable main column" subtitle="fi-growable (w-full flex-1) claims remaining space at md+" />
            </FlexItem>
            <FlexItem>
              <Button color="primary" size="sm">Follow</Button>
            </FlexItem>
          </Flex>

          <Flex from="sm" alignment="between" verticalAlignment="center" dense>
            <FlexItem><Badge color="info">Dense 12px gap</Badge></FlexItem>
            <FlexItem><Badge color="success">alignment: between</Badge></FlexItem>
          </Flex>
        </GalleryCard>

        {/* 5. Fieldset — SCHEMA-005-001 */}
        <GalleryCard
          specId="SCHEMA-005-001"
          title="Fieldset"
          description="Composes primitive Fieldset (PRIM-011-001) with child schema grid, required mark, labelHidden, and not-contained mode."
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <Fieldset label="Shipping Address" required columns={{ default: 1, sm: 2 }}>
              <GridCol columnSpanFull>
                <GalleryBox title="Street" subtitle="columnSpanFull inside Fieldset grid" />
              </GridCol>
              <GalleryBox title="City" />
              <GalleryBox title="Postal Code" />
            </Fieldset>
            <Fieldset label="Not-contained variant" contained={false} columns={2}>
              <GalleryBox title="Option A" subtitle="Borderless pt-6" />
              <GalleryBox title="Option B" subtitle="Legend visible" />
            </Fieldset>
          </Grid>
        </GalleryCard>

        {/* 6. Section — SCHEMA-006-001 */}
        <GalleryCard
          specId="SCHEMA-006-001"
          title="Section"
          description="Composes primitive Section (PRIM-026-001) with header/footer actions, label row, aside/contentBefore, collapsible persistence, and auto-nesting heading levels."
        >
          <Section
            label="Outer Label Mode (.fi-sc-section-label-ctn)"
            heading="Order Summary"
            description="Auto-nested heading levels, header/footer actions, and collapsible chrome."
            icon="o-shopping-bag"
            iconColor="primary"
            collapsible
            persistCollapsed
            persistId="schemas-gallery-order"
            columns={{ default: 1, md: 2 }}
            headerActions={<Button size="xs" color="gray" outlined>Export</Button>}
            footerActions={
              <Actions alignment="end">
                <Button size="sm" color="primary">Save</Button>
                <Button size="sm" color="gray" outlined>Cancel</Button>
              </Actions>
            }
          >
            <Section heading="Nested Section (h3)" compact secondary>
              <Text content="Heading level increments automatically inside parent Section." />
            </Section>
            <Section heading="Divided Card" divided>
              <Text content="Row 1 inside divided section" />
              <Text content="Row 2 separated by hairline border" />
            </Section>
          </Section>

          <Section
            heading="Aside Layout"
            description="contentBefore flips content column ahead of heading at md+."
            aside
            contentBefore
          >
            <GalleryBox title="Aside Content" subtitle="Spans 2/3 columns at md+" />
          </Section>
        </GalleryCard>

        {/* 7. Tabs — SCHEMA-007-001 */}
        <GalleryCard
          specId="SCHEMA-007-001"
          title="Tabs"
          description="Composes primitive .fi-tabs strip with ARIA tablist/tabpanel, keyboard navigation (RTL-aware), vertical/contained variants, lazy badge loading, and overflow dropdown."
        >
          <Tabs
            label="Contained horizontal tabs"
            contained
            tabs={overflowDemoTabs.slice(0, 4)}
          />

          <Tabs
            label="Uncontained floating tabs"
            contained={false}
            tabs={overflowDemoTabs.slice(0, 3)}
          />

          <Tabs
            label="Vertical tabs"
            contained
            vertical
            tabs={overflowDemoTabs.slice(0, 3)}
          />

          <div className="max-w-md">
            <Text content="Overflow dropdown (constrained max-w-md)" weight="medium" color="neutral" className="mb-2" />
            <Tabs
              label="Overflow tabs"
              contained
              tabs={overflowDemoTabs}
            />
          </div>
        </GalleryCard>

        {/* 8. Wizard — SCHEMA-008-001 */}
        <GalleryCard
          specId="SCHEMA-008-001"
          title="Wizard"
          description="Interactive multi-step flow with step circles, chevron separators (RTL rotated), mobile single-step header, validation-gated Next, and skippable/contained/hiddenHeader variants."
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={wizardContained}
                onChange={(e) => setWizardContained(e.target.checked)}
              />
              <span>contained</span>
            </label>
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={wizardSkippable}
                onChange={(e) => setWizardSkippable(e.target.checked)}
              />
              <span>skippable</span>
            </label>
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={wizardHideHeader}
                onChange={(e) => setWizardHideHeader(e.target.checked)}
              />
              <span>hiddenHeader</span>
            </label>
          </div>

          <Wizard
            steps={wizardSteps}
            contained={wizardContained}
            skippable={wizardSkippable}
            hiddenHeader={wizardHideHeader}
            onSubmit={() => setWizardSubmitMsg('Wizard submitted!')}
            onCancel={() => setWizardSubmitMsg('Wizard cancelled.')}
          />

          {wizardSubmitMsg && (
            <Callout color="info" icon="o-bell" heading={wizardSubmitMsg} />
          )}
        </GalleryCard>

        {/* 9. FusedGroup — SCHEMA-004-001 */}
        <GalleryCard
          specId="SCHEMA-004-001"
          title="FusedGroup"
          description="Single outer ring/shadow/radius, hairline dividers, CSS descendant reset stripping child InputWrapper chrome, and shared label/helper/error."
        >
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-x-2 text-sm">
              <InputCheckbox
                checked={fusedInvalid}
                onChange={(e) => setFusedInvalid(e.target.checked)}
              />
              <span>Show error state</span>
            </label>
          </div>

          <Grid columns={{ default: 1, md: 2 }}>
            <FusedGroup
              label="Price (row mode)"
              required
              helperText="Focus either control to see the single outer ring."
              error={fusedInvalid ? 'Amount must be greater than zero.' : undefined}
              columns={2}
            >
              <InputWrapper valid={!fusedInvalid}>
                <Input
                  value={fusedAmount}
                  onChange={(e) => setFusedAmount(e.target.value)}
                  placeholder="0.00"
                />
              </InputWrapper>
              <InputWrapper valid={!fusedInvalid}>
                <InputSelect
                  value={fusedCurrency}
                  onChange={(e) => setFusedCurrency(e.target.value)}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </InputSelect>
              </InputWrapper>
            </FusedGroup>

            <FusedGroup label="Stacked vertical mode" helperText="divide-y, rounded top/bottom outer corners">
              <InputWrapper>
                <Input placeholder="First name" />
              </InputWrapper>
              <InputWrapper>
                <Input placeholder="Last name" />
              </InputWrapper>
            </FusedGroup>
          </Grid>
        </GalleryCard>

        {/* 10. Form — SCHEMA-014-001 */}
        <GalleryCard
          specId="SCHEMA-014-001"
          title="Form"
          description="Semantic <form> wrapper with 24px vertical gap (dense 12px), header/footer slots, and native Enter-to-submit handling."
        >
          <label className="inline-flex items-center gap-x-2 text-sm">
            <InputCheckbox
              checked={formDense}
              onChange={(e) => setFormDense(e.target.checked)}
            />
            <span>dense (12px gap)</span>
          </label>
          <Form
            dense={formDense}
            header={<Text content="Press Enter inside the input or click Submit." />}
            footer={
              <Actions alignment="start">
                <Button type="submit" color="primary">Subscribe</Button>
                <Badge color="gray">Submissions: {formSubmitCount}</Badge>
              </Actions>
            }
            onSubmit={() => setFormSubmitCount((c) => c + 1)}
          >
            <InputWrapper>
              <Input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="email@example.com"
              />
            </InputWrapper>
          </Form>
        </GalleryCard>

        {/* 11. Actions — SCHEMA-011-001 */}
        <GalleryCard
          specId="SCHEMA-011-001"
          title="Actions"
          description="Composes primitive Actions (PRIM-001-001) with label row, alignment, fullWidth, verticalAlignment, and sticky bottom bar mode."
        >
          <Actions
            label="Quick Actions"
            beforeLabel={<Icon name="o-bolt" size="sm" />}
            afterLabel={<Badge color="gray" size="sm">3</Badge>}
            alignment="between"
            belowContent={<Text content="Below-content slot" size="xs" />}
          >
            <Button size="sm" color="primary">Save changes</Button>
            <Button size="sm" color="gray" outlined>Discard</Button>
          </Actions>

          <Actions fullWidth>
            <Button size="sm" color="gray" outlined>Export CSV</Button>
            <Button size="sm" color="primary">Generate report</Button>
          </Actions>

          <div>
            <Button
              size="sm"
              color={showStickyBar ? 'danger' : 'gray'}
              outlined
              onClick={() => setShowStickyBar((v) => !v)}
            >
              {showStickyBar ? 'Hide sticky bottom bar' : 'Preview sticky bottom bar'}
            </Button>
          </div>

          {showStickyBar && (
            <Actions sticky alignment="end">
              <Button size="sm" color="primary" onClick={() => setShowStickyBar(false)}>
                Save &amp; close
              </Button>
              <Button size="sm" color="gray" outlined onClick={() => setShowStickyBar(false)}>
                Dismiss
              </Button>
            </Actions>
          )}
        </GalleryCard>

        {/* 12. Text — SCHEMA-015-001 */}
        <GalleryCard
          specId="SCHEMA-015-001"
          title="Text"
          description="Plain inline text (muted default, neutral emphasized, semantic colors), sizes xs–lg, weights, fonts, icons, badge mode, and keyboard-operable copyable state."
        >
          <div className="flex flex-wrap items-center gap-4">
            <Text content="Default muted (sm)" />
            <Text content="Neutral emphasized" color="neutral" weight="medium" />
            <Text content="xs label" size="xs" />
            <Text content="md body" size="md" weight="semibold" />
            <Text content="lg display" size="lg" weight="bold" color="neutral" />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Text content="Sans font" fontFamily="sans" color="neutral" />
            <Text content="Serif font" fontFamily="serif" color="neutral" />
            <Text content="MONO-CODE-42" fontFamily="mono" copyable color="primary" icon="o-clipboard" />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Text content="Ships within 24 hours" icon="o-truck" color="success" />
            <Text content="Low stock" icon="o-exclamation-triangle" iconPosition="after" color="warning" />
            <Text content="Payment failed" icon="o-x-circle" color="danger" />
            <Text content="Badge mode" badge color="primary" icon="o-sparkles" />
            <Text content="Copyable badge" badge copyable color="info" icon="o-document-duplicate" />
          </div>
        </GalleryCard>

        {/* 13. Callout — SCHEMA-009-001 */}
        <GalleryCard
          specId="SCHEMA-009-001"
          title="Callout"
          description="Composes primitive Callout (PRIM-007-001) with danger/info/success/warning status presets setting both semantic color and default icon."
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <SchemaCallout
              status="info"
              heading="Information"
              description="Status preset sets color + default icon together."
            />
            <SchemaCallout
              status="success"
              heading="Payment confirmed"
              description="Invoice #1042 has been settled."
            />
            <SchemaCallout
              status="warning"
              heading="Payment overdue"
              description="This invoice was due 3 days ago."
              footerActions={<Button size="xs" color="warning" outlined>Send reminder</Button>}
            />
            <SchemaCallout
              status="danger"
              heading="Action required"
              description="Webhook verification failed."
              hidden={schemaCalloutDismissed}
              controlActions={
                <Button
                  size="xs"
                  color="gray"
                  outlined
                  onClick={() => setSchemaCalloutDismissed(true)}
                >
                  Dismiss
                </Button>
              }
            />
          </Grid>
          {schemaCalloutDismissed && (
            <div>
              <Button size="xs" color="gray" outlined onClick={() => setSchemaCalloutDismissed(false)}>
                Restore dismissed callout
              </Button>
            </div>
          )}
        </GalleryCard>

        {/* 14. EmptyState — SCHEMA-010-001 */}
        <GalleryCard
          specId="SCHEMA-010-001"
          title="EmptyState"
          description="Composes primitive EmptyState (PRIM-010-001) with required heading, compact & not-contained variants, and footer actions."
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <SchemaEmptyState
              heading="No orders yet"
              description="Orders placed in your storefront will appear here."
              icon="o-shopping-bag"
              iconColor="primary"
              footer={<Button size="sm" color="primary">Create order</Button>}
            />
            <SchemaEmptyState
              heading="No results"
              description="Try adjusting your filters."
              icon="o-magnifying-glass"
              iconColor="gray"
              compact
              contained={false}
            />
          </Grid>
        </GalleryCard>

        {/* 15. Icon — SCHEMA-016-001 */}
        <GalleryCard
          specId="SCHEMA-016-001"
          title="Icon"
          description="Standalone schema icon: gray-400/500 default, 500/400 semantic shades (not --text), size scale, tooltip, and htmlIcon inline-block mode."
        >
          <div className="flex flex-wrap items-center gap-6">
            <SchemaIcon icon="o-bell" tooltip="Default muted gray-400/500" />
            <SchemaIcon icon="o-check-circle" color="success" size="lg" tooltip="Success 500/400" />
            <SchemaIcon icon="o-sparkles" color="primary" size="xl" tooltip="Primary 500/400" />
            <SchemaIcon icon="o-exclamation-triangle" color="warning" size="md" />
            <SchemaIcon icon="o-x-circle" color="danger" size="md" />
            <SchemaIcon
              htmlIcon={<Badge color="info" size="xs">SVG</Badge>}
              tooltip="htmlIcon (.fi-sc-icon-htmlable)"
            />
          </div>
        </GalleryCard>

        {/* 16. Image — SCHEMA-017-001 */}
        <GalleryCard
          specId="SCHEMA-017-001"
          title="Image"
          description="Required alt text, 8px radius, gray-300 border in light mode that vanishes (transparent) in dark mode, and start/center/end alignment."
        >
          <Grid columns={{ default: 1, md: 3 }}>
            <SchemaImage src={SAMPLE_AVATAR} alt="Start-aligned square" size={80} />
            <SchemaImage src={SAMPLE_AVATAR} alt="Center-aligned image" width={120} height={80} alignment="center" tooltip="Centered via mx-auto" />
            <SchemaImage src={SAMPLE_AVATAR} alt="End-aligned image" size={80} alignment="end" tooltip="End-aligned via ms-auto" />
          </Grid>
        </GalleryCard>

        {/* 17. UnorderedList — SCHEMA-018-001 */}
        <GalleryCard
          specId="SCHEMA-018-001"
          title="UnorderedList"
          description="Semantic <ul> with ms-3 list-disc markers, wrapping each child in <li> across xs, sm, md, and lg sizes."
        >
          <Grid columns={{ default: 1, md: 4 }}>
            {(['xs', 'sm', 'md', 'lg'] as const).map((sz) => (
              <div key={sz} className="rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
                <Text content={`size="${sz}"`} fontFamily="mono" size="xs" className="mb-2" />
                <UnorderedList size={sz}>
                  <Text content="Free shipping" size={sz} />
                  <Text content="30-day returns" size={sz} />
                </UnorderedList>
              </div>
            ))}
          </Grid>
        </GalleryCard>

        {/* 18. Html — SCHEMA-019-001 */}
        <GalleryCard
          specId="SCHEMA-019-001"
          title="Html"
          description="Trusted developer-authored raw HTML escape hatch (dangerouslySetInnerHTML, zero wrapper chrome). XSS boundary documented in source."
        >
          <SchemaHtml content='<p class="text-sm text-fi-muted">Developer-authored markup: <strong class="font-semibold text-fi-text">Terms &amp; Conditions</strong> apply to all orders.</p>' />
        </GalleryCard>

        {/* 19. EmbeddedSchema — SCHEMA-012-001 */}
        <GalleryCard
          specId="SCHEMA-012-001"
          title="EmbeddedSchema"
          description="Resolves named schemas from SchemaRegistryProvider; unknown names fail loudly in dev."
        >
          <label className="inline-flex items-center gap-x-2 text-sm">
            <InputCheckbox
              checked={showUnknownEmbeddedSchema}
              onChange={(e) => setShowUnknownEmbeddedSchema(e.target.checked)}
            />
            <span>Simulate unknown schema name (dev warning)</span>
          </label>
          <SchemaRegistryProvider
            schemas={{
              address: (
                <Fieldset label="Shared Address Schema" columns={2}>
                  <GalleryBox title="Street" subtitle="Resolved from registry" />
                  <GalleryBox title="City" subtitle="Zero wrapper chrome" />
                </Fieldset>
              ),
            }}
          >
            <EmbeddedSchema name={showUnknownEmbeddedSchema ? 'missing_schema' : 'address'} />
          </SchemaRegistryProvider>
        </GalleryCard>

        {/* 20. EmbeddedTable — SCHEMA-013-001 */}
        <GalleryCard
          specId="SCHEMA-013-001"
          title="EmbeddedTable"
          description="Schema mount point delegating to TableRegistryProvider or direct component prop (tables engine arrives in a later batch)."
        >
          <TableRegistryProvider
            hostTable={DemoTableStub}
            tables={{ orders: DemoTableStub }}
          >
            <Grid columns={{ default: 1, md: 2 }}>
              <EmbeddedTable data={{ source: 'hostTable' }} />
              <EmbeddedTable table="orders" data={{ customerId: 42 }} />
            </Grid>
          </TableRegistryProvider>
        </GalleryCard>

        {/* 21. View — SCHEMA-020-001 */}
        <GalleryCard
          specId="SCHEMA-020-001"
          title="View"
          description="Custom React component slot receiving SchemaViewData (state, record, operation, utilities), direct ReactNode, or ViewRegistryProvider lookup."
        >
          <Schema state={runtimeState} operation="edit">
            <ViewRegistryProvider views={{ 'order.summary': CustomSchemaView }}>
              <Grid columns={{ default: 1, md: 2 }}>
                <SchemaView name="order.summary" data={{ currency: 'EUR' }} />
                <SchemaView component={<GalleryBox title="Direct ReactNode View" subtitle="Zero wrapper chrome" />} />
              </Grid>
            </ViewRegistryProvider>
          </Schema>
        </GalleryCard>

        {/* 22. Livewire — SCHEMA-021-001 */}
        <GalleryCard
          specId="SCHEMA-021-001"
          title="Livewire"
          description="Mount point for arbitrary components with data props and optional Suspense lazy loading (LoadingPlaceholder fallback)."
        >
          <div className="flex items-center gap-3">
            <Button size="xs" color="gray" outlined onClick={() => setLivewireKey((k) => k + 1)}>
              Remount lazy component
            </Button>
          </div>
          <Livewire
            key={livewireKey}
            component={LazyDemoWidget}
            data={{ orderId: 'OR-90210' }}
            lazy
          />
        </GalleryCard>

        {/* 23. RenderHook — SCHEMA-022-001 */}
        <GalleryCard
          specId="SCHEMA-022-001"
          title="RenderHook"
          description="Plugin extension slot resolved from RenderHookRegistryProvider; matches scopes and renders null when unregistered."
        >
          <div className="flex flex-wrap items-center gap-2">
            <ButtonGroup>
              {(['shop', 'blog', 'none'] as const).map((sc) => (
                <Button
                  key={sc}
                  size="xs"
                  color={renderHookScope === sc ? 'primary' : 'gray'}
                  outlined={renderHookScope !== sc}
                  onClick={() => setRenderHookScope(sc)}
                >
                  scope: {sc}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          <RenderHookRegistryProvider
            hooks={{
              'order.form.after-details': [
                {
                  scopes: ['shop'],
                  render: () => (
                    <Badge color="success">Registered hook rendered for scope &quot;shop&quot;</Badge>
                  ),
                },
              ],
            }}
          >
            <div className="rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface">
              <RenderHook
                name="order.form.after-details"
                scopes={renderHookScope === 'none' ? undefined : renderHookScope}
              />
              {renderHookScope !== 'shop' && (
                <span className="text-xs text-fi-muted">
                  (RenderHook returned null — nothing registered for this scope)
                </span>
              )}
            </div>
          </RenderHookRegistryProvider>
        </GalleryCard>

        {/* 24. JsComponent — SCHEMA-023-001 */}
        <GalleryCard
          specId="SCHEMA-023-001"
          title="JsComponent"
          description="Production async-component mount (.fi-async-component) with loading placeholder, mounted widget content, explicit error, and ErrorBoundary."
        >
          <div className="flex flex-wrap items-center gap-2">
            <ButtonGroup>
              {(['ready', 'loading', 'error', 'throw'] as const).map((mode) => (
                <Button
                  key={mode}
                  size="xs"
                  color={jsMode === mode ? 'primary' : 'gray'}
                  outlined={jsMode !== mode}
                  onClick={() => setJsMode(mode)}
                >
                  {mode}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          <JsComponent
            renderer={jsMode === 'throw' ? BrokenJsWidget : DemoJsWidget}
            config={{ label: 'Interactive JS Widget' }}
            value={jsCounter}
            onChange={(next) => setJsCounter(Number(next))}
            loading={jsMode === 'loading'}
            error={jsMode === 'error' ? 'Failed to initialize widget.' : undefined}
          />
        </GalleryCard>
      </main>
    </div>
  );
}
