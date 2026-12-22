'use client';

/** Live examples for schema layout components, adapted from the former gallery. */
import { useState } from 'react';
import {
  Actions,
  Callout,
  EmbeddedSchema,
  EmbeddedTable,
  EmptyState,
  Fieldset,
  Flex,
  FlexItem,
  Form,
  FusedGroup,
  Grid,
  Group,
  Html,
  Icon,
  Image,
  JsComponent,
  Livewire,
  RenderHook,
  RenderHookRegistryProvider,
  Schema,
  SchemaCol,
  SchemaRegistryProvider,
  Section,
  TableRegistryProvider,
  Tabs,
  Text,
  UnorderedList,
  View,
  ViewRegistryProvider,
  Wizard,
} from '../../components/schemas';
import { Badge, Button, Input, InputSelect, InputWrapper } from '../../components/primitives';
import { TextInput } from '../../components/forms';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '40rem' } as const;
const box = {
  border: '1px solid var(--role-border)',
  borderRadius: '0.75rem',
  padding: '1rem',
  background: 'var(--role-surface-bg)',
} as const;
const AVATAR =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#0f766e"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13 10-24 24-24s24 11 24 24" fill="white" opacity="0.9"/></svg>',
  );

function Box({ title }: { title: string }) {
  return <div style={box}>{title}</div>;
}

export const SCHEMAS_EXAMPLES: ExampleRegistry = {
  'schemas-actions': ex(
    () => (
      <div style={wrap}>
        <Actions alignment="end">
          <Button color="gray" outlined>Discard</Button>
          <Button>Save changes</Button>
        </Actions>
      </div>
    ),
    `import { Actions } from 'filament-ui-react/components/schemas';\nimport { Button } from 'filament-ui-react/components/primitives';\n\n<Actions alignment="end">\n  <Button color="gray" outlined>Discard</Button>\n  <Button>Save changes</Button>\n</Actions>`,
  ),
  'schemas-callout': ex(
    () => (
      <div style={wrap}>
        <Callout color="info" icon="o-information-circle" heading="Heads up"
          description="Schema callouts compose inside forms and infolists." />
      </div>
    ),
    `import { Callout } from 'filament-ui-react/components/schemas';\n\n<Callout color="info" icon="o-information-circle"\n  heading="Heads up" description="…" />`,
  ),
  'embedded-schema': ex(
    () => (
      <div style={wrap}>
        <SchemaRegistryProvider schemas={{
          address: (
            <Fieldset label="Shared address schema" columns={2}>
              <Box title="Street — resolved from registry" />
              <Box title="City" />
            </Fieldset>
          ),
        }}>
          <EmbeddedSchema name="address" />
        </SchemaRegistryProvider>
      </div>
    ),
    `import { EmbeddedSchema, SchemaRegistryProvider }\n  from 'filament-ui-react/components/schemas';\n\n<SchemaRegistryProvider schemas={{ address: <AddressFields /> }}>\n  <EmbeddedSchema name="address" />\n</SchemaRegistryProvider>`,
  ),
  'embedded-table': ex(
    () => (
      <div style={wrap}>
        <TableRegistryProvider>
          <EmbeddedTable table="orders" data={{ customerId: 42 }} />
        </TableRegistryProvider>
      </div>
    ),
    `import { EmbeddedTable, TableRegistryProvider }\n  from 'filament-ui-react/components/schemas';\n\n<TableRegistryProvider>\n  <EmbeddedTable table="orders" data={{ customerId: 42 }} />\n</TableRegistryProvider>`,
  ),
  'schemas-empty-state': ex(
    () => (
      <div style={wrap}>
        <EmptyState heading="No results" description="Try a different search term."
          icon="o-magnifying-glass" />
      </div>
    ),
    `import { EmptyState } from 'filament-ui-react/components/schemas';\n\n<EmptyState heading="No results" icon="o-magnifying-glass"\n  description="Try a different search term." />`,
  ),
  'schemas-fieldset': ex(
    () => (
      <div style={wrap}>
        <Fieldset label="Shipping address" required columns={{ default: 1, sm: 2 }}>
          <TextInput name="street" label="Street" value="Herengracht 420" onChange={() => {}} />
          <TextInput name="city" label="City" value="Amsterdam" onChange={() => {}} />
        </Fieldset>
      </div>
    ),
    `import { Fieldset } from 'filament-ui-react/components/schemas';\n\n<Fieldset label="Shipping address" required columns={2}>\n  <TextInput name="street" label="Street" … />\n  <TextInput name="city" label="City" … />\n</Fieldset>`,
  ),
  flex: ex(
    () => (
      <div style={wrap}>
        <Flex from="md" verticalAlignment="center">
          <FlexItem><Badge color="info">Start</Badge></FlexItem>
          <FlexItem growable><Box title="Growable middle" /></FlexItem>
          <FlexItem><Badge color="success">End</Badge></FlexItem>
        </Flex>
      </div>
    ),
    `import { Flex, FlexItem } from 'filament-ui-react/components/schemas';\n\n<Flex from="md" verticalAlignment="center">\n  <FlexItem>Start</FlexItem>\n  <FlexItem growable>Middle</FlexItem>\n  <FlexItem>End</FlexItem>\n</Flex>`,
  ),
  'flex-item': ex(
    () => (
      <div style={wrap}>
        <Flex alignment="between" verticalAlignment="center">
          <FlexItem><strong>Order #1042</strong></FlexItem>
          <FlexItem><Badge color="success">Delivered</Badge></FlexItem>
        </Flex>
      </div>
    ),
    `import { Flex, FlexItem } from 'filament-ui-react/components/schemas';\n\n<Flex alignment="between">\n  <FlexItem><strong>Order #1042</strong></FlexItem>\n  <FlexItem>Delivered</FlexItem>\n</Flex>`,
  ),
  form: ex(
    () => {
      const [count, setCount] = useState(0);
      const [email, setEmail] = useState('');
      return (
        <div style={wrap}>
          <Form
            header={<Text content="Press Enter inside the input or click Subscribe." />}
            footer={
              <Actions alignment="start">
                <Button type="submit">Subscribe</Button>
                <Badge color="gray">Submissions: {count}</Badge>
              </Actions>
            }
            onSubmit={() => setCount((c) => c + 1)}
          >
            <TextInput name="email" label="Email" type="email" value={email}
              onChange={(v) => setEmail(String(v ?? ''))} placeholder="you@example.com" />
          </Form>
        </div>
      );
    },
    `import { Actions, Form, Text } from 'filament-ui-react/components/schemas';\n\n<Form onSubmit={subscribe}\n  header={<Text content="Join the newsletter." />}\n  footer={<Actions><Button type="submit">Subscribe</Button></Actions>}>\n  <TextInput name="email" label="Email" … />\n</Form>`,
  ),
  'fused-group': ex(
    () => (
      <div style={wrap}>
        <FusedGroup label="Price">
          <InputWrapper><Input defaultValue="149.00" aria-label="Amount" /></InputWrapper>
          <InputWrapper>
            <InputSelect aria-label="Currency">
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </InputSelect>
          </InputWrapper>
        </FusedGroup>
      </div>
    ),
    `import { FusedGroup } from 'filament-ui-react/components/schemas';\nimport { Input, InputSelect, InputWrapper }\n  from 'filament-ui-react/components/primitives';\n\n<FusedGroup label="Price">\n  <InputWrapper><Input defaultValue="149.00" /></InputWrapper>\n  <InputWrapper><InputSelect>…</InputSelect></InputWrapper>\n</FusedGroup>`,
  ),
  grid: ex(
    () => (
      <div style={wrap}>
        <Grid columns={{ default: 1, md: 3 }}>
          <SchemaCol columnSpan={2}><Box title="Spans 2 columns" /></SchemaCol>
          <SchemaCol><Box title="1 column" /></SchemaCol>
          <SchemaCol columnSpanFull><Box title="Full width" /></SchemaCol>
        </Grid>
      </div>
    ),
    `import { Grid, SchemaCol } from 'filament-ui-react/components/schemas';\n\n<Grid columns={{ default: 1, md: 3 }}>\n  <SchemaCol columnSpan={2}>…</SchemaCol>\n  <SchemaCol>…</SchemaCol>\n  <SchemaCol columnSpanFull>…</SchemaCol>\n</Grid>`,
  ),
  group: ex(
    () => (
      <div style={wrap}>
        <Group columns={{ default: 1, md: 2 }}>
          <TextInput name="first_name" label="First name" value="Ada" onChange={() => {}} />
          <TextInput name="last_name" label="Last name" value="Lovelace" onChange={() => {}} />
        </Group>
      </div>
    ),
    `import { Group } from 'filament-ui-react/components/schemas';\n\n<Group columns={{ default: 1, md: 2 }}>\n  <TextInput name="first_name" label="First name" … />\n  <TextInput name="last_name" label="Last name" … />\n</Group>`,
  ),
  html: ex(
    () => (
      <div style={wrap}>
        <Html content='<p>Developer-authored markup: <strong>Terms &amp; Conditions</strong> apply to all orders.</p>' />
      </div>
    ),
    `import { Html } from 'filament-ui-react/components/schemas';\n\n<Html content="<p><strong>Terms</strong> apply to all orders.</p>" />`,
  ),
  'schemas-icon': ex(
    () => (
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Icon icon="o-bell" tooltip="Notifications" />
        <Icon icon="o-check-circle" color="success" size="lg" />
        <Icon icon="o-sparkles" color="primary" size="xl" />
        <Icon icon="o-exclamation-triangle" color="warning" />
      </div>
    ),
    `import { Icon } from 'filament-ui-react/components/schemas';\n\n<Icon icon="o-check-circle" color="success" size="lg" />`,
  ),
  image: ex(
    () => (
      <div style={wrap}>
        <Grid columns={{ default: 1, md: 3 }}>
          <Image src={AVATAR} alt="Start-aligned" size={80} />
          <Image src={AVATAR} alt="Center-aligned" width={120} height={80} alignment="center" />
          <Image src={AVATAR} alt="End-aligned" size={80} alignment="end" />
        </Grid>
      </div>
    ),
    `import { Image } from 'filament-ui-react/components/schemas';\n\n<Image src="/ada.jpg" alt="Ada" size={80} alignment="center" />`,
  ),
  'js-component': ex(
    () => {
      const [value, setValue] = useState(3);
      return (
        <div style={wrap}>
          <JsComponent
            value={value}
            onChange={(v) => setValue(Number(v))}
            config={{ max: 5 }}
            renderer={({ value: current, onChange, config }) => (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {Array.from({ length: Number((config as { max?: number })?.max ?? 5) }, (_, i) => i + 1).map((level) => (
                  <Button key={level} size="sm"
                    color={Number(current) >= level ? 'primary' : 'gray'}
                    outlined={Number(current) < level}
                    onClick={() => onChange?.(level)}>
                    {level}
                  </Button>
                ))}
              </div>
            )}
          />
        </div>
      );
    },
    `import { JsComponent } from 'filament-ui-react/components/schemas';\n\n<JsComponent value={score} onChange={setScore}\n  config={{ max: 5 }} renderer={ScoreRenderer} />`,
  ),
  livewire: ex(
    () => (
      <div style={wrap}>
        <Livewire
          component={() => (
            <div style={box}>
              <Badge color="info" size="sm">Mounted React translation</Badge>
              <p style={{ margin: '0.5rem 0 0' }}>Stands in for a Livewire component mount.</p>
            </div>
          )}
        />
      </div>
    ),
    `import { Livewire } from 'filament-ui-react/components/schemas';\n\n<Livewire component={MountedWidget} data={{ recordId: 42 }} />`,
  ),
  'render-hook': ex(
    () => (
      <div style={wrap}>
        <RenderHookRegistryProvider hooks={{
          'order.form.after-details': [{
            render: () => (
              <Badge color="success">Registered hook rendered for this scope</Badge>
            ),
          }],
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Box title="Order details form" />
            <RenderHook name="order.form.after-details" />
          </div>
        </RenderHookRegistryProvider>
      </div>
    ),
    `import { RenderHook, RenderHookRegistryProvider }\n  from 'filament-ui-react/components/schemas';\n\n<RenderHookRegistryProvider hooks={{\n  'order.form.after-details': () => <Badge>Hook</Badge>,\n}}>\n  <RenderHook name="order.form.after-details" />\n</RenderHookRegistryProvider>`,
  ),
  'render-hook-registry-provider': ex(
    () => (
      <div style={wrap}>
        <RenderHookRegistryProvider hooks={{
          'panel.footer': [{ render: () => <Badge color="info">Footer hook content</Badge> }],
        }}>
          <RenderHook name="panel.footer" />
        </RenderHookRegistryProvider>
      </div>
    ),
    `import { RenderHookRegistryProvider }\n  from 'filament-ui-react/components/schemas';\n\n<RenderHookRegistryProvider hooks={hooks}>\n  {children}\n</RenderHookRegistryProvider>`,
  ),
  schema: ex(
    () => (
      <div style={wrap}>
        <Schema state={{ country: 'NL' }} operation="edit" columns={{ default: 1, md: 2 }}>
          <TextInput name="name" label="Name" value="Ada Lovelace" onChange={() => {}} />
          <TextInput name="country" label="Country" value="Netherlands" onChange={() => {}} />
        </Schema>
      </div>
    ),
    `import { Schema } from 'filament-ui-react/components/schemas';\n\n<Schema state={state} operation="edit" columns={2}>\n  <TextInput name="name" label="Name" … />\n  <TextInput name="country" label="Country" … />\n</Schema>`,
  ),
  'schema-col': ex(
    () => (
      <div style={wrap}>
        <Grid columns={3}>
          <SchemaCol columnSpan={2}><Box title="columnSpan={2}" /></SchemaCol>
          <SchemaCol><Box title="1" /></SchemaCol>
        </Grid>
      </div>
    ),
    `import { Grid, SchemaCol } from 'filament-ui-react/components/schemas';\n\n<Grid columns={3}>\n  <SchemaCol columnSpan={2}>…</SchemaCol>\n  <SchemaCol>…</SchemaCol>\n</Grid>`,
  ),
  'schema-registry-provider': ex(
    () => (
      <div style={wrap}>
        <SchemaRegistryProvider schemas={{
          summary: <Box title="Registered summary schema" />,
        }}>
          <EmbeddedSchema name="summary" />
        </SchemaRegistryProvider>
      </div>
    ),
    `import { SchemaRegistryProvider } from 'filament-ui-react/components/schemas';\n\n<SchemaRegistryProvider schemas={{ summary: <Summary /> }}>\n  {children}\n</SchemaRegistryProvider>`,
  ),
  'schemas-section': ex(
    () => (
      <div style={wrap}>
        <Section heading="Order summary" description="Totals update as items change."
          columns={{ default: 1, md: 2 }}>
          <Box title="Subtotal $129.00" />
          <Box title="Shipping $9.00" />
        </Section>
      </div>
    ),
    `import { Section } from 'filament-ui-react/components/schemas';\n\n<Section heading="Order summary" columns={2}>\n  …\n</Section>`,
  ),
  'table-registry-provider': ex(
    () => (
      <div style={wrap}>
        <TableRegistryProvider>
          <EmbeddedTable table="customers" data={{ tenantId: 1 }} />
        </TableRegistryProvider>
      </div>
    ),
    `import { TableRegistryProvider } from 'filament-ui-react/components/schemas';\n\n<TableRegistryProvider>{children}</TableRegistryProvider>`,
  ),
  'schemas-tabs': ex(
    () => (
      <div style={wrap}>
        <Tabs
          label="Record tabs"
          contained
          tabs={[
            { id: 'overview', label: 'Overview', icon: 'o-home', content: <Text content="Overview panel content." /> },
            { id: 'details', label: 'Details', icon: 'o-document-text', badge: 4, content: <Text content="Details panel content." /> },
            { id: 'pricing', label: 'Pricing', icon: 'o-banknotes', content: <Text content="Pricing panel content." /> },
          ]}
        />
      </div>
    ),
    `import { Tabs, Text } from 'filament-ui-react/components/schemas';\n\n<Tabs label="Record tabs" contained tabs={[\n  { id: 'overview', label: 'Overview', icon: 'o-home',\n    content: <Text content="Overview panel." /> },\n  { id: 'details', label: 'Details', badge: 4,\n    content: <Text content="Details panel." /> },\n]} />`,
  ),
  text: ex(
    () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Text content="Large semibold text" size="lg" weight="semibold" />
        <Text content="Neutral medium text" weight="medium" color="neutral" />
        <Text content="Small mono text" size="sm" fontFamily="mono" />
        <Text content="Copyable API key" copyable copyValue="fi_live_demo" />
      </div>
    ),
    `import { Text } from 'filament-ui-react/components/schemas';\n\n<Text content="Large semibold text" size="lg" weight="semibold" />\n<Text content="Copyable API key" copyable copyValue={key} />`,
  ),
  'unordered-list': ex(
    () => (
      <UnorderedList>
        <Text content="Free shipping" />
        <Text content="30-day returns" />
        <Text content="2-year warranty" />
      </UnorderedList>
    ),
    `import { Text, UnorderedList } from 'filament-ui-react/components/schemas';\n\n<UnorderedList>\n  <Text content="Free shipping" />\n  <Text content="30-day returns" />\n</UnorderedList>`,
  ),
  view: ex(
    () => (
      <div style={wrap}>
        <ViewRegistryProvider views={{
          'order.summary': () => <Box title="Registered order summary view" />,
        }}>
          <View name="order.summary" data={{ currency: 'EUR' }} />
        </ViewRegistryProvider>
      </div>
    ),
    `import { View, ViewRegistryProvider } from 'filament-ui-react/components/schemas';\n\n<ViewRegistryProvider views={{ 'order.summary': OrderSummary }}>\n  <View name="order.summary" data={{ currency: 'EUR' }} />\n</ViewRegistryProvider>`,
  ),
  'view-registry-provider': ex(
    () => (
      <div style={wrap}>
        <ViewRegistryProvider views={{
          'order.summary': () => <Box title="View resolved from the registry" />,
        }}>
          <View name="order.summary" />
        </ViewRegistryProvider>
      </div>
    ),
    `import { ViewRegistryProvider } from 'filament-ui-react/components/schemas';\n\n<ViewRegistryProvider views={views}>{children}</ViewRegistryProvider>`,
  ),
  wizard: ex(
    () => {
      const [message, setMessage] = useState('');
      return (
        <div style={wrap}>
          <Wizard
            skippable
            onSubmit={() => setMessage('Wizard submitted!')}
            steps={[
              {
                id: 'customer', label: 'Customer', description: 'Account & contact',
                icon: 'o-user',
                content: <TextInput name="customer_name" label="Name" value="Ada Lovelace" onChange={() => {}} />,
              },
              {
                id: 'shipping', label: 'Shipping', description: 'Address & method',
                icon: 'o-truck',
                content: <TextInput name="city" label="City" value="Amsterdam" onChange={() => {}} />,
              },
              {
                id: 'review', label: 'Review', icon: 'o-check-circle',
                content: <Text content="Review everything, then submit." />,
              },
            ]}
          />
          {message ? <p style={{ marginTop: '1rem' }}><Badge color="success">{message}</Badge></p> : null}
        </div>
      );
    },
    `import { Wizard } from 'filament-ui-react/components/schemas';\n\n<Wizard skippable onSubmit={submit} steps={[\n  { id: 'customer', label: 'Customer', icon: 'o-user',\n    content: <CustomerFields /> },\n  { id: 'review', label: 'Review', icon: 'o-check-circle',\n    content: <ReviewStep /> },\n]} />`,
  ),
};
