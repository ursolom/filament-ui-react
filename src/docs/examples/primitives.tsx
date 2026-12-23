'use client';

/** Live examples for primitives, adapted from the former gallery. */
import { useRef, useState } from 'react';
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
  FloatingPortal,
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
  ModalDescription,
  ModalHeading,
  Pagination,
  PaginationItem,
  Section,
  SectionDescription,
  SectionHeading,
  Tabs,
  TabsItem,
  Toggle,
} from '../../components/primitives';
import { ex, type ExampleRegistry } from './types';

const AVATAR =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#2563eb"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13 10-24 24-24s24 11 24 24" fill="white" opacity="0.9"/></svg>',
  );

const wrap = { width: '100%', maxWidth: '34rem' } as const;
const stack = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  width: '100%',
  maxWidth: '34rem',
} as const;
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.75rem',
} as const;

function ButtonDemo() {
  const [count, setCount] = useState(0);
  return (
    <div style={row}>
      <Button icon="o-plus" onClick={() => setCount((c) => c + 1)}>
        Create record
      </Button>
      <Button color="gray" outlined onClick={() => setCount(0)}>
        Reset
      </Button>
      <Badge color="info">Clicked {count}×</Badge>
    </div>
  );
}
function ButtonVariants() {
  return (
    <div style={stack}>
      <div style={row}>
        <Button color="primary">Primary</Button>
        <Button color="success" icon="o-check">Success</Button>
        <Button color="warning">Warning</Button>
        <Button color="danger" outlined>Delete</Button>
        <Button color="gray">Gray</Button>
      </div>
      <div style={row}>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="xl" badge="3">Extra large</Button>
      </div>
      <div style={row}>
        <Button loading>Processing</Button>
        <Button disabled>Disabled</Button>
        <Button href="#button" color="gray" outlined icon="o-arrow-top-right-on-square" iconPosition="after">
          Link button
        </Button>
      </div>
    </div>
  );
}
function BadgeDemo() {
  const [tags, setTags] = useState(['Design', 'Frontend', 'Filament']);
  return (
    <div style={row}>
      {tags.map((tag) => (
        <Badge key={tag} color="primary" onDelete={() => setTags(tags.filter((t) => t !== tag))}>
          {tag}
        </Badge>
      ))}
      {tags.length === 0 ? <span>All tags removed — reload to reset.</span> : null}
    </div>
  );
}
function BadgeVariants() {
  return (
    <div style={row}>
      <Badge color="primary">Primary</Badge>
      <Badge color="success" icon="o-check-circle">Shipped</Badge>
      <Badge color="warning">Pending</Badge>
      <Badge color="danger">Failed</Badge>
      <Badge color="info" size="sm">Small</Badge>
      <Badge color="gray">Default size</Badge>
    </div>
  );
}
function ToggleDemo() {
  const [checked, setChecked] = useState(true);
  return (
    <div style={row}>
      <Toggle checked={checked} onChange={setChecked} ariaLabel="Notifications" />
      <span>{checked ? 'Notifications on' : 'Notifications off'}</span>
    </div>
  );
}
function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button color="danger" onClick={() => setOpen(true)}>Delete order…</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        heading="Delete order?"
        description="This permanently removes order #1042 and its line items."
        icon="o-trash"
        iconColor="danger"
        footer={
          <div style={{ ...row, justifyContent: 'flex-end' }}>
            <Button color="gray" outlined onClick={() => setOpen(false)}>Cancel</Button>
            <Button color="danger" onClick={() => setOpen(false)}>Delete</Button>
          </div>
        }
      />
    </>
  );
}
function DropdownDemo() {
  const [last, setLast] = useState('None yet');
  return (
    <div style={row}>
      <Dropdown trigger={<Button color="gray" icon="o-chevron-down" iconPosition="after">Actions menu</Button>}>
        <DropdownHeader icon="o-user-circle">Account &amp; order</DropdownHeader>
        <DropdownList>
          <DropdownListItem icon="o-pencil-square" onClick={() => setLast('Edit record')}>Edit record</DropdownListItem>
          <DropdownListItem icon="o-document-duplicate" badge="New" badgeColor="info" onClick={() => setLast('Duplicate')}>Duplicate</DropdownListItem>
          <DropdownListItem icon="o-lock-closed" disabled>Locked action</DropdownListItem>
          <DropdownListItem icon="o-trash" color="danger" onClick={() => setLast('Delete')}>Delete</DropdownListItem>
        </DropdownList>
      </Dropdown>
      <Badge color="gray">Last: {last}</Badge>
    </div>
  );
}
function TabsDemo() {
  const [tab, setTab] = useState('orders');
  return (
    <div style={wrap}>
      <Tabs label="Order tabs">
        <TabsItem active={tab === 'overview'} icon="o-squares-2x2" onClick={() => setTab('overview')}>Overview</TabsItem>
        <TabsItem active={tab === 'orders'} icon="o-shopping-bag" badge={12} onClick={() => setTab('orders')}>Orders</TabsItem>
        <TabsItem active={tab === 'notes'} icon="o-chat-bubble-left" badge="3" badgeColor="danger" onClick={() => setTab('notes')}>Notes</TabsItem>
      </Tabs>
      <p style={{ marginTop: '1rem' }}>Active tab: <strong>{tab}</strong></p>
    </div>
  );
}
function PaginationDemo() {
  const [page, setPage] = useState(5);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}
function CalloutDemo() {
  const [visible, setVisible] = useState(true);
  if (!visible) return <Button size="sm" color="gray" onClick={() => setVisible(true)}>Show callout again</Button>;
  return (
    <div style={wrap}>
      <Callout
        color="warning"
        icon="o-exclamation-triangle"
        heading="Storage almost full"
        description="You have used 92% of your workspace storage."
        controls={<IconButton icon="o-x-mark" label="Dismiss" size="sm" onClick={() => setVisible(false)} />}
      />
    </div>
  );
}
function CalloutVariants() {
  return (
    <div style={stack}>
      <Callout color="info" icon="o-information-circle" heading="Info callout" description="Neutral information for the reader." />
      <Callout color="success" icon="o-check-circle" heading="Saved" description="Your changes are live." />
      <Callout color="danger" icon="o-x-circle" heading="Import failed" description="3 rows could not be imported." />
    </div>
  );
}
function InputDemo() {
  const [value, setValue] = useState('filamentphp');
  return (
    <div style={wrap}>
      <InputWrapper prefix="https://" suffix=".com">
        <Input value={value} onChange={(e) => setValue(e.target.value)} aria-label="Domain" />
      </InputWrapper>
    </div>
  );
}
function OtpDemo() {
  const [value, setValue] = useState('42');
  return (
    <div style={stack}>
      <InputOneTimeCode value={value} onChange={setValue} />
      <span>Code so far: {value || '—'}</span>
    </div>
  );
}
function FloatingPortalDemo() {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <span ref={anchorRef as never} style={{ display: 'inline-block' }}>
        <Button color="gray" onClick={() => setOpen((v) => !v)}>
          Toggle floating panel
        </Button>
      </span>
      {open ? (
        <FloatingPortal anchorRef={anchorRef} placement="bottom-start">
          <div style={{ border: '1px solid var(--role-border)', borderRadius: '0.75rem', background: 'var(--role-surface-bg)', padding: '1rem', boxShadow: '0 12px 32px rgb(0 0 0 / 0.16)', maxWidth: '18rem' }}>
            Portalled to the body, positioned against the anchor — the layer every select, date picker and dropdown popup uses.
          </div>
        </FloatingPortal>
      ) : null}
    </div>
  );
}

export const PRIMITIVES_EXAMPLES: ExampleRegistry = {
  'primitives-actions': ex(
    () => (
      <div style={wrap}>
        <Actions alignment="end">
          <Button color="gray" outlined>Discard</Button>
          <Button>Save changes</Button>
        </Actions>
      </div>
    ),
    `import { Actions, Button } from 'filament-ui-react/components/primitives';\n\n<Actions alignment="end">\n  <Button color="gray" outlined>Discard</Button>\n  <Button>Save changes</Button>\n</Actions>`,
  ),
  avatar: ex(
    () => (
      <div style={row}>
        <Avatar src={AVATAR} alt="Ada Lovelace" />
        <Avatar src={AVATAR} alt="Ada Lovelace" circular size="lg" />
        <Avatar src={AVATAR} alt="Ada Lovelace" circular size="xl" />
      </div>
    ),
    `import { Avatar } from 'filament-ui-react/components/primitives';\n\n<Avatar src="/ada.jpg" alt="Ada Lovelace" circular size="lg" />`,
  ),
  badge: ex(
    BadgeDemo,
    `import { Badge } from 'filament-ui-react/components/primitives';\n\n<Badge color="primary" onDelete={() => remove(tag)}>{tag}</Badge>`,
    { demo: BadgeVariants, code: `<Badge color="success" icon="o-check-circle">Shipped</Badge>\n<Badge color="warning">Pending</Badge>\n<Badge color="danger">Failed</Badge>` },
  ),
  breadcrumbs: ex(
    () => (
      <Breadcrumbs
        items={[
          { label: 'Shop', href: '#shop' },
          { label: 'Orders', href: '#orders' },
          { label: 'Order #1042' },
        ]}
      />
    ),
    `import { Breadcrumbs } from 'filament-ui-react/components/primitives';\n\n<Breadcrumbs items={[\n  { label: 'Shop', href: '/admin/shop' },\n  { label: 'Orders', href: '/admin/shop/orders' },\n  { label: 'Order #1042' },\n]} />`,
  ),
  button: ex(
    ButtonDemo,
    `import { Button } from 'filament-ui-react/components/primitives';\n\n<Button icon="o-plus" onClick={createRecord}>Create record</Button>\n<Button color="gray" outlined onClick={reset}>Reset</Button>`,
    { demo: ButtonVariants, code: `<Button color="success" icon="o-check">Success</Button>\n<Button color="danger" outlined>Delete</Button>\n<Button size="xl" badge="3">Extra large</Button>\n<Button loading>Processing</Button>` },
  ),
  'button-group': ex(
    () => (
      <ButtonGroup>
        <Button size="sm" color="primary">Day</Button>
        <Button size="sm" color="gray">Week</Button>
        <Button size="sm" color="gray">Month</Button>
      </ButtonGroup>
    ),
    `import { Button, ButtonGroup } from 'filament-ui-react/components/primitives';\n\n<ButtonGroup>\n  <Button size="sm" color="primary">Day</Button>\n  <Button size="sm" color="gray">Week</Button>\n</ButtonGroup>`,
  ),
  'primitives-callout': ex(
    CalloutDemo,
    `import { Callout } from 'filament-ui-react/components/primitives';\n\n<Callout color="warning" icon="o-exclamation-triangle"\n  heading="Storage almost full"\n  description="You have used 92% of your workspace storage." />`,
    { demo: CalloutVariants, code: `<Callout color="success" icon="o-check-circle" heading="Saved" />\n<Callout color="danger" icon="o-x-circle" heading="Import failed" />` },
  ),
  card: ex(
    () => (
      <div style={wrap}>
        <Card>
          <strong>Customer profile</strong>
          <p style={{ margin: '0.5rem 0 0' }}>A headerless contained section — the alias wrapper for simple surfaces.</p>
        </Card>
      </div>
    ),
    `import { Card } from 'filament-ui-react/components/primitives';\n\n<Card>\n  <strong>Customer profile</strong>\n  <p>Simple contained surface.</p>\n</Card>`,
  ),
  dropdown: ex(
    DropdownDemo,
    `import { Button, Dropdown, DropdownHeader, DropdownList, DropdownListItem }\n  from 'filament-ui-react/components/primitives';\n\n<Dropdown trigger={<Button color="gray">Actions menu</Button>}>\n  <DropdownHeader icon="o-user-circle">Account</DropdownHeader>\n  <DropdownList>\n    <DropdownListItem icon="o-pencil-square" onClick={edit}>\n      Edit record\n    </DropdownListItem>\n  </DropdownList>\n</Dropdown>`,
  ),
  'dropdown-header': ex(
    () => (
      <div style={{ ...wrap, maxWidth: '16rem', border: '1px solid var(--role-border)', borderRadius: '0.75rem', padding: '0.375rem' }}>
        <DropdownHeader icon="o-user-circle">Account &amp; order</DropdownHeader>
        <DropdownList>
          <DropdownListItem icon="o-cog-6-tooth">Settings</DropdownListItem>
        </DropdownList>
      </div>
    ),
    `import { DropdownHeader } from 'filament-ui-react/components/primitives';\n\n<DropdownHeader icon="o-user-circle">Account & order</DropdownHeader>`,
  ),
  'dropdown-list': ex(
    () => (
      <div style={{ ...wrap, maxWidth: '16rem', border: '1px solid var(--role-border)', borderRadius: '0.75rem', padding: '0.375rem' }}>
        <DropdownList>
          <DropdownListItem icon="o-pencil-square">Edit record</DropdownListItem>
          <DropdownListItem icon="o-document-duplicate" badge="New" badgeColor="info">Duplicate</DropdownListItem>
          <DropdownListItem icon="o-trash" color="danger">Delete</DropdownListItem>
        </DropdownList>
      </div>
    ),
    `import { DropdownList, DropdownListItem } from 'filament-ui-react/components/primitives';\n\n<DropdownList>\n  <DropdownListItem icon="o-pencil-square">Edit record</DropdownListItem>\n  <DropdownListItem icon="o-trash" color="danger">Delete</DropdownListItem>\n</DropdownList>`,
  ),
  'dropdown-list-item': ex(
    () => (
      <div style={{ ...wrap, maxWidth: '16rem', border: '1px solid var(--role-border)', borderRadius: '0.75rem', padding: '0.375rem' }}>
        <DropdownList>
          <DropdownListItem icon="o-check" selected>Selected item</DropdownListItem>
          <DropdownListItem icon="o-arrow-path" loading closeOnClick={false}>Syncing item</DropdownListItem>
          <DropdownListItem icon="o-lock-closed" disabled>Locked action</DropdownListItem>
        </DropdownList>
      </div>
    ),
    `import { DropdownListItem } from 'filament-ui-react/components/primitives';\n\n<DropdownListItem icon="o-check" selected>Selected item</DropdownListItem>\n<DropdownListItem icon="o-lock-closed" disabled>Locked action</DropdownListItem>`,
  ),
  'primitives-empty-state': ex(
    () => (
      <div style={wrap}>
        <EmptyState
          heading="No orders yet"
          description="Orders you create will appear here."
          icon="o-shopping-bag"
          footer={<Button size="sm" icon="o-plus">Create order</Button>}
        />
      </div>
    ),
    `import { Button, EmptyState } from 'filament-ui-react/components/primitives';\n\n<EmptyState heading="No orders yet"\n  description="Orders you create will appear here."\n  icon="o-shopping-bag"\n  footer={<Button size="sm" icon="o-plus">Create order</Button>} />`,
  ),
  'primitives-fieldset': ex(
    () => (
      <div style={wrap}>
        <Fieldset label="Shipping address" required>
          <div style={stack}>
            <InputWrapper><Input placeholder="Street" aria-label="Street" /></InputWrapper>
            <InputWrapper><Input placeholder="City" aria-label="City" /></InputWrapper>
          </div>
        </Fieldset>
      </div>
    ),
    `import { Fieldset, Input, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<Fieldset label="Shipping address" required>\n  <InputWrapper><Input placeholder="Street" /></InputWrapper>\n  <InputWrapper><Input placeholder="City" /></InputWrapper>\n</Fieldset>`,
  ),
  'floating-portal': ex(
    FloatingPortalDemo,
    `import { FloatingPortal } from 'filament-ui-react/components/primitives';\n\nconst anchorRef = useRef<HTMLButtonElement>(null);\n<button ref={anchorRef} onClick={() => setOpen(v => !v)}>Toggle</button>\n{open && (\n  <FloatingPortal anchorRef={anchorRef} placement="bottom-start">\n    <div>Portalled panel</div>\n  </FloatingPortal>\n)}`,
  ),
  'primitives-icon': ex(
    () => (
      <div style={row}>
        <Icon name="o-home" />
        <Icon name="o-shopping-bag" size="lg" />
        <Icon name="s-star" size="xl" />
        <Icon name="o-bell" size="sm" />
      </div>
    ),
    `import { Icon } from 'filament-ui-react/components/primitives';\n\n<Icon name="o-home" />\n<Icon name="o-shopping-bag" size="lg" />`,
  ),
  'icon-button': ex(
    () => (
      <div style={row}>
        <IconButton icon="o-pencil-square" label="Edit" />
        <IconButton icon="o-trash" label="Delete" color="danger" />
        <IconButton icon="o-bell" label="Notifications" badge="3" />
        <IconButton icon="o-arrow-path" label="Sync" loading />
      </div>
    ),
    `import { IconButton } from 'filament-ui-react/components/primitives';\n\n<IconButton icon="o-pencil-square" label="Edit" />\n<IconButton icon="o-bell" label="Notifications" badge="3" />`,
  ),
  input: ex(
    InputDemo,
    `import { Input, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<InputWrapper prefix="https://" suffix=".com">\n  <Input value={domain} onChange={e => setDomain(e.target.value)} />\n</InputWrapper>`,
  ),
  'input-checkbox': ex(
    () => {
      const [checked, setChecked] = useState(true);
      return (
        <label style={{ ...row, cursor: 'pointer' }}>
          <InputCheckbox checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          Accept the terms
        </label>
      );
    },
    `import { InputCheckbox } from 'filament-ui-react/components/primitives';\n\n<InputCheckbox checked={accepted}\n  onChange={e => setAccepted(e.target.checked)} />`,
  ),
  'input-one-time-code': ex(
    OtpDemo,
    `import { InputOneTimeCode } from 'filament-ui-react/components/primitives';\n\n<InputOneTimeCode value={code} onChange={setCode} />`,
  ),
  'input-radio': ex(
    () => {
      const [plan, setPlan] = useState('pro');
      return (
        <div style={stack}>
          {['starter', 'pro', 'enterprise'].map((value) => (
            <label key={value} style={{ ...row, cursor: 'pointer', textTransform: 'capitalize' }}>
              <InputRadio name="plan" value={value} checked={plan === value} onChange={() => setPlan(value)} />
              {value}
            </label>
          ))}
        </div>
      );
    },
    `import { InputRadio } from 'filament-ui-react/components/primitives';\n\n<InputRadio name="plan" value="pro" checked={plan === 'pro'}\n  onChange={() => setPlan('pro')} />`,
  ),
  'input-select': ex(
    () => {
      const [role, setRole] = useState('editor');
      return (
        <div style={wrap}>
          <InputWrapper>
            <InputSelect value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role">
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </InputSelect>
          </InputWrapper>
        </div>
      );
    },
    `import { InputSelect, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<InputWrapper>\n  <InputSelect value={role} onChange={e => setRole(e.target.value)}>\n    <option value="admin">Admin</option>\n    <option value="editor">Editor</option>\n  </InputSelect>\n</InputWrapper>`,
  ),
  'input-wrapper': ex(
    () => (
      <div style={stack}>
        <InputWrapper prefixIcon="o-magnifying-glass">
          <Input placeholder="Search records…" aria-label="Search" />
        </InputWrapper>
        <InputWrapper prefix="$" suffix="USD" valid={false}>
          <Input defaultValue="not-a-price" aria-label="Price" />
        </InputWrapper>
      </div>
    ),
    `import { Input, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<InputWrapper prefixIcon="o-magnifying-glass">\n  <Input placeholder="Search records…" />\n</InputWrapper>`,
  ),
  link: ex(
    () => (
      <div style={row}>
        <Link href="#link">Primary link</Link>
        <Link href="#link" color="gray" icon="o-arrow-top-right-on-square" iconPosition="after">External</Link>
        <Link href="#link" color="danger">Danger link</Link>
      </div>
    ),
    `import { Link } from 'filament-ui-react/components/primitives';\n\n<Link href="/admin/orders">View orders</Link>`,
  ),
  'loading-indicator': ex(
    () => (
      <div style={row}>
        <LoadingIndicator size="sm" />
        <LoadingIndicator />
        <LoadingIndicator size="lg" />
        <span>Saving…</span>
      </div>
    ),
    `import { LoadingIndicator } from 'filament-ui-react/components/primitives';\n\n<LoadingIndicator size="lg" />`,
  ),
  'loading-placeholder': ex(
    () => (
      <div style={wrap}>
        <LoadingPlaceholder label="Loading metrics…" />
      </div>
    ),
    `import { LoadingPlaceholder } from 'filament-ui-react/components/primitives';\n\n<LoadingPlaceholder label="Loading metrics…" />`,
  ),
  'loading-section': ex(
    () => (
      <div style={wrap}>
        <LoadingSection height="10rem" label="Fetching metrics…" />
      </div>
    ),
    `import { LoadingSection } from 'filament-ui-react/components/primitives';\n\n<LoadingSection height="10rem" label="Fetching metrics…" />`,
  ),
  modal: ex(
    ModalDemo,
    `import { Button, Modal } from 'filament-ui-react/components/primitives';\n\n<Button color="danger" onClick={() => setOpen(true)}>Delete order…</Button>\n<Modal open={open} onClose={() => setOpen(false)}\n  heading="Delete order?" icon="o-trash" iconColor="danger"\n  description="This permanently removes order #1042."\n  footer={<Button color="danger" onClick={destroy}>Delete</Button>} />`,
  ),
  'modal-description': ex(
    () => (
      <div style={wrap}>
        <ModalHeading>Delete order?</ModalHeading>
        <ModalDescription>This permanently removes order #1042 and its line items.</ModalDescription>
      </div>
    ),
    `import { ModalDescription } from 'filament-ui-react/components/primitives';\n\n<ModalDescription>This permanently removes the order.</ModalDescription>`,
  ),
  'modal-heading': ex(
    () => <ModalHeading>Customer summary</ModalHeading>,
    `import { ModalHeading } from 'filament-ui-react/components/primitives';\n\n<ModalHeading>Customer summary</ModalHeading>`,
  ),
  pagination: ex(
    PaginationDemo,
    `import { Pagination } from 'filament-ui-react/components/primitives';\n\n<Pagination page={page} pageCount={12} onPageChange={setPage} />`,
  ),
  'pagination-item': ex(
    () => {
      const [page, setPage] = useState(2);
      return (
        <ul style={{ ...row, listStyle: 'none', margin: 0, padding: 0 }}>
          {[1, 2, 3].map((n) => (
            <PaginationItem key={n} label={String(n)} active={page === n} onClick={() => setPage(n)} />
          ))}
          <PaginationItem label="Next" icon="o-chevron-right" onClick={() => setPage(Math.min(3, page + 1))} />
        </ul>
      );
    },
    `import { PaginationItem } from 'filament-ui-react/components/primitives';\n\n<PaginationItem label="2" active onClick={() => setPage(2)} />`,
  ),
  'primitives-section': ex(
    () => (
      <div style={wrap}>
        <Section heading="Customer profile" description="Contact and billing details." collapsible>
          <p style={{ margin: 0 }}>Section body — collapse it from the header chevron.</p>
        </Section>
      </div>
    ),
    `import { Section } from 'filament-ui-react/components/primitives';\n\n<Section heading="Customer profile"\n  description="Contact and billing details." collapsible>\n  …\n</Section>`,
    {
      demo: () => (
        <div style={stack}>
          <Section heading="Compact & secondary" compact secondary><p style={{ margin: 0 }}>Compact secondary section.</p></Section>
          <Section heading="Aside layout" aside description="Heading sits beside the content."><p style={{ margin: 0 }}>Aside content column.</p></Section>
          <Section heading="Not contained" contained={false} divided><p style={{ margin: 0 }}>Divided, uncontained section.</p></Section>
        </div>
      ),
      code: `<Section heading="Compact" compact secondary>…</Section>\n<Section heading="Aside" aside>…</Section>\n<Section heading="Plain" contained={false} divided>…</Section>`,
    },
  ),
  'section-description': ex(
    () => (
      <div style={wrap}>
        <SectionHeading>Customer profile</SectionHeading>
        <SectionDescription>Contact and billing details for this customer.</SectionDescription>
      </div>
    ),
    `import { SectionDescription } from 'filament-ui-react/components/primitives';\n\n<SectionDescription>Contact and billing details.</SectionDescription>`,
  ),
  'section-heading': ex(
    () => <SectionHeading>Customer profile</SectionHeading>,
    `import { SectionHeading } from 'filament-ui-react/components/primitives';\n\n<SectionHeading>Customer profile</SectionHeading>`,
  ),
  'primitives-tabs': ex(
    TabsDemo,
    `import { Tabs, TabsItem } from 'filament-ui-react/components/primitives';\n\n<Tabs label="Order tabs">\n  <TabsItem active={tab === 'overview'} onClick={() => setTab('overview')}>\n    Overview\n  </TabsItem>\n  <TabsItem active={tab === 'orders'} badge={12}\n    onClick={() => setTab('orders')}>Orders</TabsItem>\n</Tabs>`,
  ),
  'tabs-item': ex(
    () => {
      const [tab, setTab] = useState('details');
      return (
        <Tabs contained label="Record tabs">
          <TabsItem active={tab === 'details'} onClick={() => setTab('details')}>Details</TabsItem>
          <TabsItem active={tab === 'shipping'} badge="Ready" badgeColor="success" onClick={() => setTab('shipping')}>Shipping</TabsItem>
          <TabsItem active={tab === 'history'} icon="o-clock" onClick={() => setTab('history')}>History</TabsItem>
        </Tabs>
      );
    },
    `import { Tabs, TabsItem } from 'filament-ui-react/components/primitives';\n\n<TabsItem active badge="Ready" badgeColor="success">Shipping</TabsItem>`,
  ),
  'primitives-toggle': ex(
    ToggleDemo,
    `import { Toggle } from 'filament-ui-react/components/primitives';\n\n<Toggle checked={enabled} onChange={setEnabled}\n  ariaLabel="Notifications" />`,
    {
      demo: () => {
        const [a, setA] = useState(true);
        const [b, setB] = useState(true);
        return (
          <div style={row}>
            <Toggle checked={a} onChange={setA} onColor="success" ariaLabel="Success toggle" />
            <Toggle checked={b} onChange={setB} onColor="danger" onIcon="o-check" offIcon="o-x-mark" ariaLabel="Icon toggle" />
            <Toggle checked={false} onChange={() => {}} disabled ariaLabel="Disabled toggle" />
          </div>
        );
      },
      code: `<Toggle checked={a} onChange={setA} onColor="success" />\n<Toggle checked={b} onChange={setB} onIcon="o-check" offIcon="o-x-mark" />`,
    },
  ),
};
