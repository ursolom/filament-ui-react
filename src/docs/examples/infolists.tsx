'use client';

/** Live examples for infolist entries, adapted from the former gallery. */
import {
  CodeEntry,
  ColorEntry,
  EntryPlaceholder,
  EntryShell,
  IconEntry,
  ImageEntry,
  Infolist,
  KeyValueEntry,
  RepeatableEntry,
  TextEntry,
  ViewEntry,
} from '../../components/infolists';
import { Badge } from '../../components/primitives';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '40rem' } as const;
const AVATAR =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#2563eb"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13 10-24 24-24s24 11 24 24" fill="white" opacity="0.9"/></svg>',
  );

export const INFOLISTS_EXAMPLES: ExampleRegistry = {
  'code-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <CodeEntry name="payload" label="JSON payload" language="json" copyable
            code={{ order: 1042, status: 'shipped', total: 129.0 }} />
        </Infolist>
      </div>
    ),
    `import { CodeEntry, Infolist } from 'filament-ui-react/components/infolists';\n\n<Infolist>\n  <CodeEntry name="payload" label="JSON payload" language="json"\n    copyable code={order.payload} />\n</Infolist>`,
  ),
  'color-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist columns={{ default: 1, md: 2 }}>
          <ColorEntry name="brand" label="Brand color" value="hsl(217, 91%, 60%)" copyable />
          <ColorEntry name="palette" label="Palette" copyable
            value={['hsl(217, 91%, 60%)', 'hsl(38, 92%, 50%)', 'hsl(158, 64%, 52%)']} />
        </Infolist>
      </div>
    ),
    `import { ColorEntry } from 'filament-ui-react/components/infolists';\n\n<ColorEntry name="brand" label="Brand color"\n  value="hsl(217, 91%, 60%)" copyable />`,
  ),
  'entry-placeholder': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <EntryShell name="notes" label="Customer notes">
            <EntryPlaceholder>No notes recorded</EntryPlaceholder>
          </EntryShell>
        </Infolist>
      </div>
    ),
    `import { EntryPlaceholder, EntryShell }\n  from 'filament-ui-react/components/infolists';\n\n<EntryShell name="notes" label="Customer notes">\n  <EntryPlaceholder>No notes recorded</EntryPlaceholder>\n</EntryShell>`,
  ),
  'entry-shell': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <EntryShell name="status" label="Status" helperText="Updated by the fulfilment webhook.">
            <Badge color="success">Shipped</Badge>
          </EntryShell>
        </Infolist>
      </div>
    ),
    `import { EntryShell } from 'filament-ui-react/components/infolists';\n\n<EntryShell name="status" label="Status">\n  <Badge color="success">Shipped</Badge>\n</EntryShell>`,
  ),
  'icon-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist columns={{ default: 1, md: 2 }}>
          <IconEntry name="is_active" label="Active" value={true} boolean />
          <IconEntry name="is_archived" label="Archived" value={false} boolean />
          <IconEntry name="flags" label="Flags" value={['o-check-circle', 'o-star', 'o-bell']}
            listWithLineBreaks colorForValue={() => 'primary'} />
        </Infolist>
      </div>
    ),
    `import { IconEntry } from 'filament-ui-react/components/infolists';\n\n<IconEntry name="is_active" label="Active" value={record.active} boolean />`,
  ),
  'image-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist columns={{ default: 1, md: 2 }}>
          <ImageEntry name="avatar" label="Avatar" src={AVATAR} alt="Ada Lovelace" circular size="4rem" />
          <ImageEntry name="team" label="Team" src={[AVATAR, AVATAR, AVATAR]}
            alt={(_src, i) => `Team member ${i + 1}`} circular stacked overlap={2} ring={2} />
        </Infolist>
      </div>
    ),
    `import { ImageEntry } from 'filament-ui-react/components/infolists';\n\n<ImageEntry name="avatar" label="Avatar" src={user.avatarUrl}\n  alt={user.name} circular size="4rem" />`,
  ),
  infolist: ex(
    () => (
      <div style={wrap}>
        <Infolist columns={{ default: 1, lg: 2 }}>
          <TextEntry name="order_number" label="Order number" value="ORD-2026-0042" copyable />
          <TextEntry name="status" label="Status" value="Processing" badge color="warning" icon="o-clock" />
          <TextEntry name="total" label="Total" value={12490.5} numeric size="lg" weight="semibold" />
          <TextEntry name="notes" label="Notes" value={null} placeholder="No notes recorded" />
        </Infolist>
      </div>
    ),
    `import { Infolist, TextEntry } from 'filament-ui-react/components/infolists';\n\n<Infolist columns={{ default: 1, lg: 2 }}>\n  <TextEntry name="order_number" label="Order number"\n    value={order.number} copyable />\n  <TextEntry name="status" label="Status" value={order.status}\n    badge color="warning" />\n</Infolist>`,
  ),
  'key-value-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <KeyValueEntry name="meta" label="Panel metadata"
            data={{ theme: 'demo', primary: 'blue', font: 'Albert Sans' }}
            keyLabel="Attribute" valueLabel="Value" />
        </Infolist>
      </div>
    ),
    `import { KeyValueEntry } from 'filament-ui-react/components/infolists';\n\n<KeyValueEntry name="meta" label="Panel metadata" data={record.meta}\n  keyLabel="Attribute" valueLabel="Value" />`,
  ),
  'repeatable-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <RepeatableEntry
            name="items"
            label="Line items"
            contained
            items={[
              { product: 'Wireless Headphones', sku: 'SKU-1001' },
              { product: 'Mechanical Keyboard', sku: 'SKU-1002' },
            ]}
            renderItem={(item) => (
              <Infolist columns={2} dense>
                <TextEntry label="Product" value={item.product} weight="medium" />
                <TextEntry label="SKU" value={item.sku} fontFamily="mono" />
              </Infolist>
            )}
          />
        </Infolist>
      </div>
    ),
    `import { Infolist, RepeatableEntry, TextEntry }\n  from 'filament-ui-react/components/infolists';\n\n<RepeatableEntry name="items" label="Line items" contained\n  items={order.items}\n  renderItem={item => (\n    <Infolist columns={2} dense>\n      <TextEntry label="Product" value={item.product} />\n      <TextEntry label="SKU" value={item.sku} fontFamily="mono" />\n    </Infolist>\n  )} />`,
  ),
  'text-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist columns={{ default: 1, lg: 2 }}>
          <TextEntry name="status" label="Status" value="Shipped" badge color="success" icon="o-truck" />
          <TextEntry name="tags" label="Tags" badge color="info" limitList={3}
            value={['filament', 'react', 'tokens', 'infolists', 'rtl']} />
          <TextEntry name="features" label="Features" bulleted
            value={['Zero hard-coded hex values', 'Tokens only', 'Dark mode + RTL']} />
          <TextEntry name="api_key" label="API key" value="fi_live_demo_9981"
            fontFamily="mono" copyable />
        </Infolist>
      </div>
    ),
    `import { TextEntry } from 'filament-ui-react/components/infolists';\n\n<TextEntry name="status" label="Status" value={order.status}\n  badge color="success" icon="o-truck" />`,
    {
      demo: () => (
        <div style={wrap}>
          <Infolist>
            <TextEntry name="total" label="Total (tabular numbers)" value={12490.5}
              numeric size="lg" weight="semibold" />
            <TextEntry name="docs" label="Documentation" value="filamentphp.com/docs"
              href="https://filamentphp.com" openUrlInNewTab color="primary" />
            <TextEntry name="empty" label="Empty state" value={null}
              placeholder="Nothing recorded" />
          </Infolist>
        </div>
      ),
      code: `<TextEntry name="total" value={total} numeric size="lg" />\n<TextEntry name="docs" value="filamentphp.com/docs" href="…" />`,
    },
  ),
  'view-entry': ex(
    () => (
      <div style={wrap}>
        <Infolist>
          <ViewEntry<number>
            name="progress"
            label="Completion"
            value={78}
            viewData={{ milestone: 'Infolists' }}
            render={({ value, viewData }) => (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>{String(viewData.milestone)}</span>
                  <strong>{value}%</strong>
                </div>
                <div style={{ height: '0.5rem', borderRadius: '999px', background: 'var(--role-hover-fill)', overflow: 'hidden' }}>
                  <div style={{ width: `${value}%`, height: '100%', background: 'var(--primary-600)' }} />
                </div>
              </div>
            )}
          />
        </Infolist>
      </div>
    ),
    `import { ViewEntry } from 'filament-ui-react/components/infolists';\n\n<ViewEntry<number> name="progress" label="Completion" value={78}\n  render={({ value }) => <ProgressBar value={value} />} />`,
  ),
};
