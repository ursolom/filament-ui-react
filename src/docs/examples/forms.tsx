'use client';

/** Live examples for form fields, adapted from the former gallery. */
import { useState } from 'react';
import {
  Builder,
  Checkbox,
  CheckboxList,
  CodeEditor,
  ColorPicker,
  DatePicker,
  DateTimePicker,
  FieldWrapper,
  FileUpload,
  Hidden,
  JsField,
  KeyValue,
  LivewireField,
  MarkdownEditor,
  ModalTableSelect,
  MorphToSelect,
  MultiSelect,
  OneTimeCodeInput,
  Placeholder,
  Radio,
  RelationshipRepeater,
  Repeater,
  RichEditor,
  Select,
  Slider,
  TableSelect,
  TagsInput,
  TextInput,
  Textarea,
  TimePicker,
  Toggle,
  ToggleButtons,
  ViewField,
  type BuilderBlockDef,
  type BuilderBlockItem,
  type FieldKey,
  type MorphToSelectType,
  type MorphToSelectValue,
  type RepeaterItemRecord,
  type UploadedFileItem,
} from '../../components/forms';
import { Badge, Button, Input, InputWrapper } from '../../components/primitives';
import { SmoothCaret } from '../../components/forms/SmoothCaret';
import { Grid } from '../../components/schemas';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '32rem' } as const;
const wide = { width: '100%', maxWidth: '44rem' } as const;
const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];
const MORPH_TYPES: MorphToSelectType[] = [
  {
    value: 'post', label: 'Post', icon: 'o-document-text', color: 'info',
    keyLabel: 'Post record', keyPlaceholder: 'Choose a post',
    options: [
      { value: 'p1', label: 'Introducing Filament 5' },
      { value: 'p2', label: 'Design Token Architecture' },
    ],
  },
  {
    value: 'video', label: 'Video', icon: 'o-video-camera', color: 'success',
    keyLabel: 'Video record', keyPlaceholder: 'Choose a video',
    options: [{ value: 'v1', label: 'Building Custom Fields' }],
  },
];
interface Member extends RepeaterItemRecord { name: string; role: string }
const BUILDER_BLOCKS: BuilderBlockDef[] = [
  {
    type: 'hero', label: 'Hero section', icon: 'o-sparkles',
    defaultData: { heading: 'Build faster with Filament' },
    render: (data, updateData) => (
      <TextInput name="hero_heading" label="Heading"
        value={String(data.heading ?? '')}
        onChange={(v) => updateData({ heading: v ?? '' })} />
    ),
    itemLabel: (data) => `Hero: ${String(data.heading ?? '')}`,
  },
  {
    type: 'text', label: 'Paragraph', icon: 'o-document-text',
    defaultData: { body: 'Token-driven layout blocks.' },
    render: (data, updateData) => (
      <Textarea name="block_body" label="Body copy" rows={3}
        value={String(data.body ?? '')}
        onChange={(v) => updateData({ body: v ?? '' })} />
    ),
  },
];

export const FORMS_EXAMPLES: ExampleRegistry = {
  builder: ex(
    () => {
      const [value, setValue] = useState<BuilderBlockItem[]>([
        { id: 'blk-1', type: 'hero', data: { heading: 'Filament React UI' } },
        { id: 'blk-2', type: 'text', data: { body: 'Drag handles use cursor-move.' } },
      ]);
      return (
        <div style={wide}>
          <Builder name="page_blocks" label="Page content blocks" value={value}
            onChange={setValue} blocks={BUILDER_BLOCKS} collapsible blockNumbers />
        </div>
      );
    },
    `import { Builder, type BuilderBlockDef } from 'filament-ui-react/components/forms';\n\nconst blocks: BuilderBlockDef[] = [{\n  type: 'hero', label: 'Hero section', icon: 'o-sparkles',\n  defaultData: { heading: 'Build faster' },\n  render: (data, updateData) => (\n    <TextInput name="heading" label="Heading"\n      value={String(data.heading ?? '')}\n      onChange={v => updateData({ heading: v ?? '' })} />\n  ),\n}];\n\n<Builder name="page_blocks" label="Page content blocks"\n  value={blocksValue} onChange={setBlocksValue} blocks={blocks} />`,
  ),
  checkbox: ex(
    () => {
      const [checked, setChecked] = useState(true);
      return (
        <div style={wrap}>
          <Checkbox name="terms" label="Accept the terms" checked={checked} onChange={setChecked}
            helperText="Required before you can continue." />
        </div>
      );
    },
    `import { Checkbox } from 'filament-ui-react/components/forms';\n\n<Checkbox name="terms" label="Accept the terms"\n  checked={accepted} onChange={setAccepted} />`,
  ),
  'checkbox-list': ex(
    () => {
      const [value, setValue] = useState<FieldKey[]>(['ts', 'css']);
      return (
        <div style={wrap}>
          <CheckboxList name="skills" label="Skills" value={value} onChange={setValue}
            options={[
              { value: 'ts', label: 'TypeScript' },
              { value: 'css', label: 'CSS / Tailwind' },
              { value: 'a11y', label: 'Accessibility' },
              { value: 'rtl', label: 'RTL layouts' },
            ]} columns={2} />
        </div>
      );
    },
    `import { CheckboxList } from 'filament-ui-react/components/forms';\n\n<CheckboxList name="skills" label="Skills" value={skills}\n  onChange={setSkills} columns={2}\n  options={[{ value: 'ts', label: 'TypeScript' }, …]} />`,
  ),
  'code-editor': ex(
    () => {
      const [value, setValue] = useState('{\n  "theme": "demo",\n  "primary": "blue"\n}');
      return (
        <div style={wide}>
          <CodeEditor name="config" label="Configuration JSON" value={value}
            onChange={setValue} language="json" wrap
            placeholder="{ … }" />
        </div>
      );
    },
    `import { CodeEditor } from 'filament-ui-react/components/forms';\n\n<CodeEditor name="config" label="Configuration JSON"\n  value={json} onChange={setJson} language="json" wrap />`,
  ),
  'color-picker': ex(
    () => {
      const [value, setValue] = useState<string | null>('#3b82f6');
      return (
        <div style={wrap}>
          <ColorPicker name="brand_color" label="Brand color" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { ColorPicker } from 'filament-ui-react/components/forms';\n\n<ColorPicker name="brand_color" label="Brand color"\n  value={color} onChange={setColor} />`,
  ),
  'date-picker': ex(
    () => {
      const [value, setValue] = useState<string | null>('2026-12-21');
      return (
        <div style={wrap}>
          <DatePicker name="starts_on" label="Start date" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { DatePicker } from 'filament-ui-react/components/forms';\n\n<DatePicker name="starts_on" label="Start date"\n  value={date} onChange={setDate} />`,
  ),
  'date-time-picker': ex(
    () => {
      const [value, setValue] = useState<string | null>('2026-12-21T14:30:00');
      return (
        <div style={wrap}>
          <DateTimePicker name="published_at" label="Published at" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { DateTimePicker } from 'filament-ui-react/components/forms';\n\n<DateTimePicker name="published_at" label="Published at"\n  value={value} onChange={setValue} />`,
  ),
  'field-wrapper': ex(
    () => (
      <div style={wrap}>
        <FieldWrapper id="docs-field" name="slug" label="Workspace slug" required
          helperText="Lowercase letters, numbers and dashes.">
          <InputWrapper prefix="filament.app/">
            <Input id="docs-field" defaultValue="acme" aria-label="Workspace slug" />
          </InputWrapper>
        </FieldWrapper>
      </div>
    ),
    `import { FieldWrapper } from 'filament-ui-react/components/forms';\nimport { Input, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<FieldWrapper id="slug" name="slug" label="Workspace slug" required\n  helperText="Lowercase letters, numbers and dashes.">\n  <InputWrapper prefix="filament.app/"><Input id="slug" /></InputWrapper>\n</FieldWrapper>`,
  ),
  'file-upload': ex(
    () => {
      const [value, setValue] = useState<UploadedFileItem | UploadedFileItem[] | null>(null);
      return (
        <div style={wide}>
          <FileUpload name="attachments" label="Attachments" value={value}
            onChange={setValue} multiple maxFiles={5} />
        </div>
      );
    },
    `import { FileUpload } from 'filament-ui-react/components/forms';\n\n<FileUpload name="attachments" label="Attachments"\n  value={files} onChange={setFiles} multiple maxFiles={5} />`,
  ),
  hidden: ex(
    () => (
      <div style={wrap}>
        <Hidden name="tenant_id" value="tenant_demo_42" />
        <p style={{ margin: 0 }}>
          A hidden field renders no visible chrome; it carries{' '}
          <code>tenant_id=tenant_demo_42</code> with the form state.
        </p>
      </div>
    ),
    `import { Hidden } from 'filament-ui-react/components/forms';\n\n<Hidden name="tenant_id" value={tenant.id} />`,
  ),
  'js-field': ex(
    () => {
      const [value, setValue] = useState(3);
      return (
        <div style={wrap}>
          <JsField<number> name="priority" label="Priority score" value={value}
            onChange={setValue} configuration={{ max: 5 }}
            helperText="Rendered by your own component, driven by configuration."
            renderer={({ id, value: current, onChange, configuration }) => (
              <div id={id} style={{ display: 'flex', gap: '0.5rem' }}>
                {Array.from({ length: Number(configuration.max ?? 5) }, (_, i) => i + 1).map((level) => (
                  <Button key={level} size="sm"
                    color={current >= level ? 'primary' : 'gray'}
                    outlined={current < level}
                    onClick={() => onChange(level)}>
                    {level}
                  </Button>
                ))}
              </div>
            )} />
        </div>
      );
    },
    `import { JsField } from 'filament-ui-react/components/forms';\n\n<JsField<number> name="priority" label="Priority score"\n  value={score} onChange={setScore} configuration={{ max: 5 }}\n  renderer={PriorityRenderer} />`,
  ),
  'key-value': ex(
    () => {
      const [value, setValue] = useState<Record<string, string>>({
        theme: 'demo', primary: 'blue', font: 'Albert Sans',
      });
      return (
        <div style={wide}>
          <KeyValue name="settings" label="Settings" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { KeyValue } from 'filament-ui-react/components/forms';\n\n<KeyValue name="settings" label="Settings"\n  value={settings} onChange={setSettings} />`,
  ),
  'livewire-field': ex(
    () => {
      const [value, setValue] = useState('Synced note');
      return (
        <div style={wrap}>
          <LivewireField<string> name="note" label="Mounted widget"
            componentName="app.forms.note-widget"
            value={value} onChange={setValue}
            component={({ value: current, onChange, disabled, readOnly, errors }) => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <Badge color="info" size="sm">React translation mount</Badge>
                <TextInput name="note_inner" label="Note" hiddenLabel value={current}
                  disabled={disabled} readOnly={readOnly} error={errors[0]}
                  onChange={(v) => onChange(String(v ?? ''))} />
              </div>
            )} />
        </div>
      );
    },
    `import { LivewireField } from 'filament-ui-react/components/forms';\n\n<LivewireField<string> name="note" label="Mounted widget"\n  componentName="app.forms.note-widget"\n  component={NoteWidget} value={note} onChange={setNote} />`,
  ),
  'markdown-editor': ex(
    () => {
      const [value, setValue] = useState('## Release notes\n\n- **Tokens** everywhere\n- Dark mode + RTL');
      return (
        <div style={wide}>
          <MarkdownEditor name="notes" label="Release notes" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { MarkdownEditor } from 'filament-ui-react/components/forms';\n\n<MarkdownEditor name="notes" label="Release notes"\n  value={markdown} onChange={setMarkdown} />`,
  ),
  'modal-table-select': ex(
    () => {
      const [value, setValue] = useState<FieldKey | FieldKey[] | null>(101);
      return (
        <div style={wrap}>
          <ModalTableSelect name="customer" label="Customer" value={value}
            onChange={setValue} tableName="CustomersTable"
            selectedLabels={{ 101: 'Acme Corp', 102: 'Northwind Traders' }}
            actionLabel="Choose customer" modalHeading="Select customer" />
        </div>
      );
    },
    `import { ModalTableSelect } from 'filament-ui-react/components/forms';\n\n<ModalTableSelect name="customer" label="Customer"\n  value={customerId} onChange={setCustomerId}\n  tableName="CustomersTable" actionLabel="Choose customer" />`,
  ),
  'morph-to-select': ex(
    () => {
      const [value, setValue] = useState<MorphToSelectValue | null>({ type: 'post', id: 'p1' });
      return (
        <div style={wrap}>
          <MorphToSelect name="commentable" label="Commentable" value={value}
            onChange={setValue} types={MORPH_TYPES} searchable required />
        </div>
      );
    },
    `import { MorphToSelect, type MorphToSelectType }\n  from 'filament-ui-react/components/forms';\n\nconst types: MorphToSelectType[] = [{\n  value: 'post', label: 'Post', icon: 'o-document-text',\n  options: [{ value: 'p1', label: 'Introducing Filament 5' }],\n}];\n\n<MorphToSelect name="commentable" label="Commentable"\n  value={value} onChange={setValue} types={types} />`,
  ),
  'multi-select': ex(
    () => {
      const [value, setValue] = useState<FieldKey[]>(['ts', 'a11y']);
      return (
        <div style={wrap}>
          <MultiSelect name="skills" label="Skills" value={value} onChange={setValue}
            options={[
              { value: 'ts', label: 'TypeScript' },
              { value: 'css', label: 'CSS / Tailwind' },
              { value: 'a11y', label: 'Accessibility' },
            ]} />
        </div>
      );
    },
    `import { MultiSelect } from 'filament-ui-react/components/forms';\n\n<MultiSelect name="skills" label="Skills" value={skills}\n  onChange={setSkills} options={skillOptions} />`,
  ),
  'one-time-code-input': ex(
    () => {
      const [value, setValue] = useState('482');
      const [done, setDone] = useState<string | null>(null);
      return (
        <div style={wrap}>
          <OneTimeCodeInput name="otp" label="Verification code" value={value}
            onChange={setValue} onComplete={setDone}
            helperText={done ? `Completed: ${done}` : 'Six digits, paste works too.'} />
        </div>
      );
    },
    `import { OneTimeCodeInput } from 'filament-ui-react/components/forms';\n\n<OneTimeCodeInput name="otp" label="Verification code"\n  value={code} onChange={setCode} onComplete={verify} />`,
  ),
  placeholder: ex(
    () => (
      <div style={wrap}>
        <Placeholder name="summary" label="Summary"
          content="3 records will be updated when you save." />
      </div>
    ),
    `import { Placeholder } from 'filament-ui-react/components/forms';\n\n<Placeholder name="summary" label="Summary"\n  content="3 records will be updated when you save." />`,
  ),
  radio: ex(
    () => {
      const [value, setValue] = useState<FieldKey | boolean | null>('medium');
      return (
        <div style={wrap}>
          <Radio name="size" label="Size" value={value} onChange={setValue}
            options={[
              { value: 'small', label: 'Small' },
              { value: 'medium', label: 'Medium' },
              { value: 'large', label: 'Large' },
            ]} />
        </div>
      );
    },
    `import { Radio } from 'filament-ui-react/components/forms';\n\n<Radio name="size" label="Size" value={size} onChange={setSize}\n  options={[{ value: 'small', label: 'Small' }, …]} />`,
  ),
  'relationship-repeater': ex(
    () => {
      const [value, setValue] = useState<Member[]>([
        { id: 'rel-1', name: 'Taylor Otwell', role: 'Owner' },
      ]);
      return (
        <div style={wide}>
          <RelationshipRepeater<Member> name="owners" label="Related owners"
            relationship="owners" value={value} onChange={setValue}
            createItem={() => ({ id: `rel-${Date.now()}`, name: '', role: 'Owner' })}
            renderItem={(item, _index, updateItem) => (
              <Grid columns={{ default: 1, md: 2 }}>
                <TextInput name="owner_name" label="Name" value={item.name}
                  onChange={(v) => updateItem({ name: String(v ?? '') })} />
                <TextInput name="owner_role" label="Role" value={item.role}
                  onChange={(v) => updateItem({ role: String(v ?? '') })} />
              </Grid>
            )} />
        </div>
      );
    },
    `import { RelationshipRepeater } from 'filament-ui-react/components/forms';\n\n<RelationshipRepeater<Member> name="owners" label="Related owners"\n  relationship="owners" value={owners} onChange={setOwners}\n  createItem={createOwner} renderItem={renderOwner} />`,
  ),
  repeater: ex(
    () => {
      const [value, setValue] = useState<Member[]>([
        { id: 'mem-1', name: 'Ada Lovelace', role: 'Architect' },
        { id: 'mem-2', name: 'Grace Hopper', role: 'Engineer' },
      ]);
      return (
        <div style={wide}>
          <Repeater<Member> name="members" label="Team members" value={value}
            onChange={setValue}
            createItem={() => ({ id: `mem-${Date.now()}`, name: '', role: '' })}
            itemLabel={(item) => item.name || 'New member'}
            renderItem={(item, _index, updateItem) => (
              <Grid columns={{ default: 1, md: 2 }}>
                <TextInput name="member_name" label="Name" value={item.name}
                  onChange={(v) => updateItem({ name: String(v ?? '') })} />
                <TextInput name="member_role" label="Role" value={item.role}
                  onChange={(v) => updateItem({ role: String(v ?? '') })} />
              </Grid>
            )} />
        </div>
      );
    },
    `import { Repeater } from 'filament-ui-react/components/forms';\n\n<Repeater<Member> name="members" label="Team members"\n  value={members} onChange={setMembers}\n  createItem={() => ({ id: crypto.randomUUID(), name: '', role: '' })}\n  renderItem={(item, _i, update) => (\n    <TextInput name="name" label="Name" value={item.name}\n      onChange={v => update({ name: String(v ?? '') })} />\n  )} />`,
  ),
  'rich-editor': ex(
    () => {
      const [value, setValue] = useState('<p>Production <strong>Filament 5.x</strong> components, recreated in React.</p>');
      return (
        <div style={wide}>
          <RichEditor name="body" label="Body" value={value} onChange={(next) => setValue(String(next))} />
        </div>
      );
    },
    `import { RichEditor } from 'filament-ui-react/components/forms';\n\n<RichEditor name="body" label="Body" value={html} onChange={setHtml} />`,
  ),
  select: ex(
    () => {
      const [value, setValue] = useState<FieldKey | FieldKey[] | null>('editor');
      return (
        <div style={wrap}>
          <Select name="role" label="Role" value={value} onChange={(v) => setValue(v as FieldKey | FieldKey[] | null)}
            options={ROLE_OPTIONS} searchable clearable />
        </div>
      );
    },
    `import { Select } from 'filament-ui-react/components/forms';\n\n<Select name="role" label="Role" value={role} onChange={setRole}\n  options={[{ value: 'admin', label: 'Admin' }, …]} searchable />`,
    {
      demo: () => {
        const [single, setSingle] = useState<FieldKey | FieldKey[] | null>('editor');
        const [multi, setMulti] = useState<FieldKey | FieldKey[] | null>(['admin', 'editor']);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', ...wrap }}>
            <Select name="role_native" label="Native select" value={single}
              onChange={(v) => setSingle(v as FieldKey | FieldKey[] | null)} options={ROLE_OPTIONS} native />
            <Select name="roles_multi" label="Multiple, searchable" value={multi}
              onChange={(v) => setMulti(v as FieldKey | FieldKey[] | null)} options={ROLE_OPTIONS} multiple searchable />
          </div>
        );
      },
      code: `<Select name="role" label="Native" native options={roles} … />\n<Select name="roles" label="Multiple" multiple searchable options={roles} … />`,
    },
  ),
  slider: ex(
    () => {
      const [value, setValue] = useState<number | number[]>(40);
      return (
        <div style={wrap}>
          <Slider name="volume" label={`Volume (${value})`} value={value}
            onChange={setValue} min={0} max={100} />
        </div>
      );
    },
    `import { Slider } from 'filament-ui-react/components/forms';\n\n<Slider name="volume" label="Volume" value={volume}\n  onChange={setVolume} min={0} max={100} />`,
  ),
  'smooth-caret': ex(
    () => {
      const [value, setValue] = useState('Type here in Smooth mode');
      return (
        <div style={wrap}>
          <SmoothCaret>
            <InputWrapper>
              <Input value={value} onChange={(e) => setValue(e.target.value)}
                aria-label="Smooth caret demo" />
            </InputWrapper>
          </SmoothCaret>
          <p style={{ marginTop: '0.75rem' }}>
            In Smooth mode (header toggle) the caret glides Word-style between
            positions; Classic mode keeps the native caret.
          </p>
        </div>
      );
    },
    `import { SmoothCaret } from 'filament-ui-react/components/forms';\nimport { Input, InputWrapper } from 'filament-ui-react/components/primitives';\n\n<SmoothCaret>\n  <InputWrapper><Input value={value} onChange={…} /></InputWrapper>\n</SmoothCaret>`,
  ),
  'table-select': ex(
    () => {
      const [value, setValue] = useState<FieldKey | FieldKey[] | null>([101, 102]);
      return (
        <div style={wrap}>
          <TableSelect name="customers" label="Customers" value={value}
            onChange={setValue} multiple tableName="CustomersTable"
            selectedLabels={{ 101: 'Acme Corp', 102: 'Northwind Traders', 103: 'Globex Systems' }} />
        </div>
      );
    },
    `import { TableSelect } from 'filament-ui-react/components/forms';\n\n<TableSelect name="customers" label="Customers" multiple\n  value={customerIds} onChange={setCustomerIds}\n  tableName="CustomersTable" selectedLabels={labels} />`,
  ),
  'tags-input': ex(
    () => {
      const [value, setValue] = useState(['filament', 'react', 'tokens']);
      return (
        <div style={wrap}>
          <TagsInput name="tags" label="Tags" value={value} onChange={setValue}
            suggestions={['typescript', 'tailwindcss', 'accessibility', 'rtl']} />
        </div>
      );
    },
    `import { TagsInput } from 'filament-ui-react/components/forms';\n\n<TagsInput name="tags" label="Tags" value={tags} onChange={setTags}\n  suggestions={['typescript', 'tailwindcss']} />`,
  ),
  'text-input': ex(
    () => {
      const [value, setValue] = useState<string | number | null>('Ada Lovelace');
      return (
        <div style={wrap}>
          <TextInput name="full_name" label="Full name" value={value}
            onChange={setValue} required prefixIcon="o-user" />
        </div>
      );
    },
    `import { TextInput } from 'filament-ui-react/components/forms';\n\n<TextInput name="full_name" label="Full name" value={name}\n  onChange={setName} required prefixIcon="o-user" />`,
    {
      demo: () => {
        const [email, setEmail] = useState<string | number | null>('bad-email');
        const [price, setPrice] = useState<string | number | null>(149);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', ...wrap }}>
            <TextInput name="email" label="Email" type="email" value={email}
              onChange={setEmail} error="Enter a valid email address." />
            <TextInput name="price" label="Price" type="number" value={price}
              onChange={setPrice} prefix="$" suffix="USD" />
            <TextInput name="locked" label="Disabled" value="Locked value"
              onChange={() => {}} disabled />
          </div>
        );
      },
      code: `<TextInput name="email" type="email" error="Enter a valid email address." … />\n<TextInput name="price" type="number" prefix="$" suffix="USD" … />`,
    },
  ),
  textarea: ex(
    () => {
      const [value, setValue] = useState<string | null>('Production Filament 5.x component library built strictly from tokens.');
      return (
        <div style={wrap}>
          <Textarea name="bio" label="Bio" value={value} onChange={setValue} rows={4} />
        </div>
      );
    },
    `import { Textarea } from 'filament-ui-react/components/forms';\n\n<Textarea name="bio" label="Bio" value={bio} onChange={setBio} rows={4} />`,
  ),
  'time-picker': ex(
    () => {
      const [value, setValue] = useState<string | null>('09:15');
      return (
        <div style={wrap}>
          <TimePicker name="starts_at" label="Start time" value={value} onChange={setValue} />
        </div>
      );
    },
    `import { TimePicker } from 'filament-ui-react/components/forms';\n\n<TimePicker name="starts_at" label="Start time"\n  value={time} onChange={setTime} />`,
  ),
  'forms-toggle': ex(
    () => {
      const [checked, setChecked] = useState(true);
      return (
        <div style={wrap}>
          <Toggle name="is_visible" label="Visible on the storefront"
            checked={checked} onChange={setChecked}
            helperText="Hidden products stay editable in the admin." />
        </div>
      );
    },
    `import { Toggle } from 'filament-ui-react/components/forms';\n\n<Toggle name="is_visible" label="Visible on the storefront"\n  checked={visible} onChange={setVisible} />`,
  ),
  'toggle-buttons': ex(
    () => {
      const [value, setValue] = useState<FieldKey | FieldKey[] | boolean | null>('review');
      return (
        <div style={wrap}>
          <ToggleButtons name="status" label="Status" value={value} onChange={setValue}
            options={[
              { value: 'draft', label: 'Draft' },
              { value: 'review', label: 'In review' },
              { value: 'published', label: 'Published' },
            ]} grouped />
        </div>
      );
    },
    `import { ToggleButtons } from 'filament-ui-react/components/forms';\n\n<ToggleButtons name="status" label="Status" grouped\n  value={status} onChange={setStatus}\n  options={[{ value: 'draft', label: 'Draft' }, …]} />`,
  ),
  'view-field': ex(
    () => {
      const [value, setValue] = useState(65);
      return (
        <div style={wrap}>
          <ViewField<number> name="completion" label="Completion" value={value}
            onChange={setValue} helperText={`Current value: ${value}%`}
            render={({ id, value: current, onChange }) => (
              <div id={id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input type="range" min={0} max={100} value={current}
                  onChange={(e) => onChange(Number(e.target.value))}
                  aria-label="Completion" style={{ flex: 1 }} />
                <Badge color="primary">{current}%</Badge>
              </div>
            )} />
        </div>
      );
    },
    `import { ViewField } from 'filament-ui-react/components/forms';\n\n<ViewField<number> name="completion" label="Completion"\n  value={completion} onChange={setCompletion}\n  render={({ value, onChange }) => (\n    <input type="range" value={value}\n      onChange={e => onChange(Number(e.target.value))} />\n  )} />`,
  ),
};
