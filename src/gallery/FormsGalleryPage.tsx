/**
 * Phase 3 — Form Fields Complete Gallery (Batches 1–3 · /gallery/forms)
 *
 * Role 3 — Component Engineer
 * Validates FIELD_OVERVIEW runtime + all 33 Phase 3 form field files
 * (Batches 1, 2 & 3) across both themes (Demo Blue/Albert Sans & Production
 * Amber/Inter), light/dark modes, and LTR/RTL.
 *
 * Zero tables engine, layout shell, or Demo screens yet. Tokens only.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  ButtonGroup,
  Icon,
  Link,
  Section,
} from '../components/primitives';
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
  Textarea,
  TextInput,
  TimePicker,
  Toggle,
  ToggleButtons,
  ViewField,
  type BuilderBlockDef,
  type BuilderBlockItem,
  type CodeEditorLanguage,
  type FieldKey,
  type FieldOption,
  type FieldOptionsEntry,
  type JsFieldRenderContext,
  type LivewireFieldMountProps,
  type MorphToSelectType,
  type MorphToSelectValue,
  type RepeaterItemRecord,
  type RepeaterTableColumn,
  type RichEditorCustomBlockDef,
  type UploadedFileItem,
} from '../components/forms';
import { Grid } from '../components/schemas';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

const ROLE_OPTIONS: FieldOption[] = [
  { value: 'admin', label: 'Administrator', description: 'Full workspace and billing access.' },
  { value: 'editor', label: 'Editor', description: 'Create, publish, and manage content.' },
  { value: 'author', label: 'Author', description: 'Draft and edit own records.' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access (locked for policy).', disabled: true },
];

const FRAMEWORK_GROUPS: FieldOptionsEntry[] = [
  {
    label: 'Frontend',
    options: [
      { value: 'react', label: 'React 19', color: 'info' },
      { value: 'vue', label: 'Vue 3', color: 'success' },
      { value: 'svelte', label: 'Svelte 5', color: 'warning' },
    ],
  },
  {
    label: 'Backend',
    options: [
      { value: 'laravel', label: 'Laravel 12', color: 'danger' },
      { value: 'node', label: 'Node.js 22', color: 'primary' },
      { value: 'go', label: 'Go 1.24', description: 'Deprecated target', disabled: true },
    ],
  },
];

const SKILL_OPTIONS: FieldOption[] = [
  { value: 'ts', label: 'TypeScript', description: 'Strict static typing across UI modules.' },
  { value: 'css', label: 'Tailwind CSS v4', description: 'Design-token compiled utilities.' },
  { value: 'a11y', label: 'Accessibility', description: 'ARIA wiring and keyboard traversal.' },
  { value: 'rtl', label: 'RTL Layouts', description: 'Logical properties and mirrored chevrons.' },
  { value: 'sql', label: 'SQL Optimization', description: 'Locked for this track.', disabled: true },
  { value: 'qa', label: 'Visual Auditing', description: 'Parity checks against pinned commits.' },
];

const STATUS_OPTIONS: FieldOption[] = [
  { value: 'draft', label: 'Draft', icon: 'pencil', color: 'gray', tooltip: 'Work in progress' },
  { value: 'review', label: 'In review', icon: 'clock', color: 'warning', tooltip: 'Pending approval' },
  { value: 'published', label: 'Published', icon: 'check-circle', color: 'success', tooltip: 'Live to users' },
  { value: 'archived', label: 'Archived', icon: 'archive-box', color: 'danger', disabled: true, tooltip: 'Locked' },
];

const PRIORITY_OPTIONS: FieldOption[] = [
  { value: 'low', label: 'Low', description: 'Non-urgent backlog improvement.' },
  { value: 'medium', label: 'Medium', description: 'Scheduled for current sprint.' },
  { value: 'high', label: 'High', description: 'Blocking release milestone.' },
  { value: 'critical', label: 'Critical', description: 'Requires admin override.', disabled: true },
];

const ASYNC_COUNTRIES: FieldOption[] = [
  { value: 'us', label: 'United States', description: 'North America' },
  { value: 'nl', label: 'Netherlands', description: 'Europe' },
  { value: 'de', label: 'Germany', description: 'Europe' },
  { value: 'jp', label: 'Japan', description: 'Asia-Pacific' },
  { value: 'br', label: 'Brazil', description: 'South America' },
  { value: 'ca', label: 'Canada', description: 'North America' },
];

const MORPH_TYPES: MorphToSelectType[] = [
  {
    value: 'post',
    label: 'Post',
    icon: 'o-document-text',
    color: 'info',
    keyLabel: 'Post record',
    keyPlaceholder: 'Choose a post',
    options: [
      { value: 'p1', label: 'Introducing Filament 5' },
      { value: 'p2', label: 'Design Token Architecture' },
      { value: 'p3', label: 'Cursor Contract Notes' },
    ],
  },
  {
    value: 'video',
    label: 'Video',
    icon: 'o-video-camera',
    color: 'success',
    keyLabel: 'Video record',
    keyPlaceholder: 'Choose a video',
    options: [
      { value: 'v1', label: 'Building Custom Fields' },
      { value: 'v2', label: 'Dark Mode & RTL Walkthrough' },
    ],
  },
  {
    value: 'product',
    label: 'Product',
    icon: 'o-shopping-bag',
    color: 'warning',
    keyLabel: 'Product record',
    keyPlaceholder: 'Choose a product',
    options: [
      { value: 'pr1', label: 'Mechanical Keyboard' },
      { value: 'pr2', label: 'Studio Monitor' },
    ],
  },
];

const SAMPLE_TAG_SUGGESTIONS = [
  'filament',
  'react',
  'typescript',
  'tailwindcss',
  'accessibility',
  'rtl',
  'tokens',
  'heroicons',
];

const TABLE_SELECT_LABELS: Record<FieldKey, string> = {
  101: 'Acme Corp',
  102: 'Northwind Traders',
  103: 'Globex Systems',
};

interface MemberRecord extends RepeaterItemRecord {
  name: string;
  role: string;
}

const REPEATER_TABLE_COLUMNS: RepeaterTableColumn[] = [
  { key: 'name', label: 'Member name' },
  { key: 'role', label: 'Role' },
];

const CODE_LANGUAGES: readonly CodeEditorLanguage[] = [
  'cpp',
  'css',
  'go',
  'html',
  'java',
  'javascript',
  'json',
  'markdown',
  'php',
  'python',
  'sql',
  'xml',
  'yaml',
];

const CODE_LANGUAGE_OPTIONS: FieldOption[] = CODE_LANGUAGES.map((lang) => ({
  value: lang,
  label: lang,
}));

const INITIAL_CODE_SAMPLE = `{
  "panel": "demo",
  "primary": "blue",
  "font": "Albert Sans",
  "topbar": false,
  "spa": true
}`;

const INITIAL_MARKDOWN_SAMPLE = `## Release Notes

Updated **Forms Batch 3** with client-side editors and *repeaters*.

- Added \`Repeater\` and \`Builder\`
- Added ~~legacy mock~~ real safe preview rendering
- See [Filament docs](https://filamentphp.com)

> All spacing, borders, and colors come strictly from tokens.

\`\`\`ts
export const batch = 3;
\`\`\``;

const INITIAL_RICH_HTML = `<h2>Project Overview</h2><p>Edit this <strong>rich text</strong> content using the sticky toolbar above, or insert a merge tag and custom block.</p><ul><li>Tokens only</li><li>Safe DOMParser allowlist</li></ul><blockquote>Cursor changes to <code>wait</code> when loading or disabled.</blockquote>`;

const RICH_MERGE_TAGS = ['customer.name', 'order.number', 'workspace.url', 'support.email'];

const RICH_CUSTOM_BLOCKS: RichEditorCustomBlockDef[] = [
  {
    id: 'cta_banner',
    label: 'Call to Action',
    templateText: '[CTA Block: Learn more]',
  },
  {
    id: 'release_note',
    label: 'Release Note',
    templateText: '[Release Note Block: v5.x]',
  },
];

const GALLERY_BUILDER_BLOCKS: BuilderBlockDef[] = [
  {
    type: 'hero',
    label: 'Hero Section',
    icon: 'o-sparkles',
    maxItems: 1,
    defaultData: { heading: 'Build faster with Filament', subheading: 'Production UI tokens in React.' },
    render: (data, updateData) => (
      <Grid columns={{ default: 1, md: 2 }}>
        <TextInput
          name="hero_heading"
          label="Heading"
          value={String(data.heading ?? '')}
          onChange={(v) => updateData({ heading: v ?? '' })}
        />
        <TextInput
          name="hero_subheading"
          label="Subheading"
          value={String(data.subheading ?? '')}
          onChange={(v) => updateData({ subheading: v ?? '' })}
        />
      </Grid>
    ),
    renderPreview: (data) => (
      <div className="rounded-lg border border-fi-border bg-fi-body p-4">
        <p className="text-base font-semibold text-fi-text">
          {String(data.heading ?? 'Untitled hero')}
        </p>
        <p className="text-sm text-fi-muted">{String(data.subheading ?? '')}</p>
      </div>
    ),
    itemLabel: (data) => (data.heading ? `Hero: ${String(data.heading)}` : 'Hero Section'),
  },
  {
    type: 'text',
    label: 'Paragraph',
    icon: 'o-document-text',
    defaultData: { body: 'Token-driven layout blocks compose smoothly inside forms.' },
    render: (data, updateData) => (
      <Textarea
        name="block_body"
        label="Body copy"
        rows={3}
        value={String(data.body ?? '')}
        onChange={(v) => updateData({ body: v ?? '' })}
      />
    ),
    renderPreview: (data) => (
      <p className="text-sm leading-6 text-fi-text">{String(data.body ?? '')}</p>
    ),
  },
  {
    type: 'callout',
    label: 'Callout',
    icon: 'o-information-circle',
    defaultData: { title: 'Note', tone: 'info' },
    render: (data, updateData) => (
      <Grid columns={{ default: 1, md: 2 }}>
        <TextInput
          name="callout_title"
          label="Callout title"
          value={String(data.title ?? '')}
          onChange={(v) => updateData({ title: v ?? '' })}
        />
        <Select
          name="callout_tone"
          label="Tone"
          value={String(data.tone ?? 'info')}
          onChange={(v) => updateData({ tone: String(v ?? 'info') })}
          options={[
            { value: 'info', label: 'Info' },
            { value: 'success', label: 'Success' },
            { value: 'warning', label: 'Warning' },
          ]}
        />
      </Grid>
    ),
    renderPreview: (data) => (
      <div className="flex items-center gap-2 rounded-lg border border-fi-border bg-fi-surface p-3">
        <Badge color={data.tone === 'success' ? 'success' : data.tone === 'warning' ? 'warning' : 'info'} size="sm">
          {String(data.tone ?? 'info')}
        </Badge>
        <span className="text-sm font-medium text-fi-text">{String(data.title ?? '')}</span>
      </div>
    ),
  },
];

function JsPriorityRenderer({
  id,
  value,
  onChange,
  disabled,
  configuration,
  describedBy,
}: JsFieldRenderContext<number>) {
  const max = typeof configuration.max === 'number' ? configuration.max : 5;
  const levels = Array.from({ length: max }, (_, idx) => idx + 1);
  return (
    <div
      id={id}
      aria-describedby={describedBy}
      className="flex flex-wrap items-center gap-2 rounded-lg border border-fi-border bg-fi-surface p-3"
    >
      {levels.map((level) => {
        const active = value >= level;
        return (
          <button
            key={level}
            type="button"
            disabled={disabled}
            onClick={() => onChange(level)}
            className={[
              'grid size-8 place-items-center rounded-lg border text-sm font-semibold transition',
              active
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-fi-border bg-fi-body text-fi-text hover:bg-fi-surface',
              disabled ? 'cursor-default opacity-60' : 'cursor-pointer',
            ].join(' ')}
          >
            {level}
          </button>
        );
      })}
      <span className="ms-2 text-xs text-fi-muted">
        Score {value}/{max}
      </span>
    </div>
  );
}

function MountedNoteWidget({
  id,
  value,
  onChange,
  disabled,
  data,
  describedBy,
}: LivewireFieldMountProps<string>) {
  const badgeText = typeof data.badge === 'string' ? data.badge : 'React mount';
  return (
    <div
      id={id}
      aria-describedby={describedBy}
      className="flex flex-col gap-2 rounded-lg border border-fi-border bg-fi-surface p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-fi-muted">
          Mounted translation component
        </span>
        <Badge color="info" size="sm">
          {badgeText}
        </Badge>
      </div>
      <TextInput
        name="livewire_widget_note"
        disableLabel
        value={value}
        disabled={disabled}
        onChange={(v) => onChange(String(v ?? ''))}
        placeholder="Synced note value..."
      />
    </div>
  );
}


export function FormsGalleryPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    applyThemeMode(themeMode);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(dir);
  }, [dir]);

  // TextInput states
  const [textVal, setTextVal] = useState<string | number | null>('Ada Lovelace');
  const [emailVal, setEmailVal] = useState<string | number | null>('ada@example.com');
  const [passVal, setPassVal] = useState<string | number | null>('s3cr3t-pass');
  const [copyVal, setCopyVal] = useState<string | number | null>('fi_live_9834_demo');
  const [numVal, setNumVal] = useState<string | number | null>(42);
  const [maskVal, setMaskVal] = useState<string | number | null>('555-019-2834');
  const [urlVal, setUrlVal] = useState<string | number | null>('filamentphp.com');
  const [errInputVal, setErrInputVal] = useState<string | number | null>('bad-email');
  const [cityVal, setCityVal] = useState<string | number | null>('Amsterdam');

  // Textarea states
  const [bioVal, setBioVal] = useState<string | null>(
    'Production Filament 5.x component library built strictly from tokens.'
  );
  const [autoVal, setAutoVal] = useState<string | null>(
    'Type more lines here to verify autosize height expansion.\nSecond line grows cleanly without scrollbar.'
  );
  const [inlineAreaVal, setInlineAreaVal] = useState<string | null>('Aligned with sm:pt-1.5.');

  // Select states
  const [nativeSelectVal, setNativeSelectVal] = useState<FieldKey | FieldKey[] | null>('editor');
  const [richSingleVal, setRichSingleVal] = useState<FieldKey | FieldKey[] | null>('react');
  const [asyncVal, setAsyncVal] = useState<FieldKey | FieldKey[] | null>('nl');
  const [multiSelectTags, setMultiSelectTags] = useState<FieldKey | FieldKey[] | null>([
    'react',
    'laravel',
    'node',
  ]);
  const [dynamicOptions, setDynamicOptions] = useState<FieldOptionsEntry[]>([
    { value: 'alpha', label: 'Alpha Team' },
    { value: 'beta', label: 'Beta Team' },
  ]);
  const [newTeamName, setNewTeamName] = useState('');
  const [teamVal, setTeamVal] = useState<FieldKey | FieldKey[] | null>('alpha');
  const [deprecatedMultiVal, setDeprecatedMultiVal] = useState<FieldKey[]>(['ts', 'a11y']);

  const loadCountriesAsync = useCallback(async (query: string) => {
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    const q = query.trim().toLowerCase();
    if (!q) return ASYNC_COUNTRIES;
    return ASYNC_COUNTRIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.description?.toLowerCase().includes(q) ?? false)
    );
  }, []);

  // Checkbox states
  const [chkInline, setChkInline] = useState(true);
  const [chkStacked, setChkStacked] = useState(false);
  const [chkIndeterminate, setChkIndeterminate] = useState(false);
  const [chkTerms, setChkTerms] = useState(false);

  // CheckboxList states
  const [skillsVal, setSkillsVal] = useState<FieldKey[]>(['ts', 'css']);
  const [skillsColVal, setSkillsColVal] = useState<FieldKey[]>(['a11y']);

  // Toggle states
  const [togVisible, setTogVisible] = useState(true);
  const [togStacked, setTogStacked] = useState(false);
  const [togIcons, setTogIcons] = useState(true);
  const [togInlineLabel, setTogInlineLabel] = useState(true);

  // ToggleButtons states
  const [tbGrouped, setTbGrouped] = useState<FieldKey | FieldKey[] | boolean | null>('review');
  const [tbUngrouped, setTbUngrouped] = useState<FieldKey | FieldKey[] | boolean | null>('draft');
  const [tbMulti, setTbMulti] = useState<FieldKey | FieldKey[] | boolean | null>(['draft', 'review']);
  const [tbBool, setTbBool] = useState<FieldKey | FieldKey[] | boolean | null>(true);
  const [tbHiddenLabels, setTbHiddenLabels] = useState<FieldKey | FieldKey[] | boolean | null>('published');

  // Radio states
  const [radioVal, setRadioVal] = useState<FieldKey | boolean | null>('medium');
  const [radioInlineVal, setRadioInlineVal] = useState<FieldKey | boolean | null>('low');
  const [radioBoolVal, setRadioBoolVal] = useState<FieldKey | boolean | null>(true);

  // Hidden carrier state
  const [hiddenVal, setHiddenVal] = useState('tenant_demo_42');

  // Batch 2 states
  const [dateVal, setDateVal] = useState<string | null>('2026-12-21');
  const [dateTimeVal, setDateTimeVal] = useState<string | null>('2026-12-21T14:30:00');
  const [timeVal, setTimeVal] = useState<string | null>('09:15');
  const [timeSecVal, setTimeSecVal] = useState<string | null>('16:45:30');
  const [nativeDateVal, setNativeDateVal] = useState<string | null>('2026-12-21');

  const [colorHexVal, setColorHexVal] = useState<string | null>('#3b82f6');
  const [colorRgbVal, setColorRgbVal] = useState<string | null>('rgb(220, 38, 38)');
  const [colorEmptyVal, setColorEmptyVal] = useState<string | null>(null);
  const [dateTimeNoSecVal, setDateTimeNoSecVal] = useState<string | null>('2026-12-21T09:15');
  const [colorRgbaVal, setColorRgbaVal] = useState<string | null>('rgba(16, 185, 129, 0.85)');
  const [colorHslVal, setColorHslVal] = useState<string | null>('hsl(38, 92%, 50%)');

  const [sliderSingleVal, setSliderSingleVal] = useState<number | number[]>(40);
  const [sliderRangeVal, setSliderRangeVal] = useState<number | number[]>([20, 75]);
  const [sliderVertVal, setSliderVertVal] = useState<number | number[]>(60);

  const [tagsVal, setTagsVal] = useState<string[]>(['filament', 'react', 'tokens']);
  const [tagsPrefixedVal, setTagsPrefixedVal] = useState<string[]>(['v5', 'batch-2']);

  const [kvVal, setKvVal] = useState<Record<string, string>>({
    theme: 'demo',
    primary: 'blue',
    font: 'Albert Sans',
  });

  const [otpVal, setOtpVal] = useState('482');
  const [otpCompleted, setOtpCompleted] = useState<string | null>(null);

  const [fileSingleVal, setFileSingleVal] = useState<UploadedFileItem | UploadedFileItem[] | null>(null);
  const [fileMultiVal, setFileMultiVal] = useState<UploadedFileItem | UploadedFileItem[] | null>([
    { id: 'team-ada', name: 'ada-lovelace.svg', size: 18432, type: 'image/svg+xml', url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#0f766e"/><circle cx="320" cy="190" r="90" fill="#ccfbf1"/><rect x="170" y="320" width="300" height="160" rx="80" fill="#134e4a"/></svg>') },
    { id: 'team-grace', name: 'grace-hopper.svg', size: 21504, type: 'image/svg+xml', url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#b45309"/><circle cx="320" cy="190" r="90" fill="#fef3c7"/><rect x="170" y="320" width="300" height="160" rx="80" fill="#78350f"/></svg>') },
    { id: 'team-alan', name: 'alan-turing.svg', size: 16384, type: 'image/svg+xml', url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#334155"/><circle cx="320" cy="190" r="90" fill="#e2e8f0"/><rect x="170" y="320" width="300" height="160" rx="80" fill="#0f172a"/></svg>') },
  ]);
  const [fileAvatarVal, setFileAvatarVal] = useState<UploadedFileItem | UploadedFileItem[] | null>({
    id: 'avatar-ada', name: 'ada-avatar.svg', size: 12288, type: 'image/svg+xml',
    url: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="#0f766e"/><circle cx="240" cy="185" r="85" fill="#ccfbf1"/><rect x="110" y="305" width="260" height="175" rx="85" fill="#134e4a"/></svg>'),
  });

  const [morphSelectVal, setMorphSelectVal] = useState<MorphToSelectValue | null>({
    type: 'post',
    id: 'p1',
  });
  const [morphToggleVal, setMorphToggleVal] = useState<MorphToSelectValue | null>({
    type: 'video',
    id: 'v1',
  });

  const [tableSelectVal, setTableSelectVal] = useState<FieldKey | FieldKey[] | null>([101, 102]);
  const [modalTableSingleVal, setModalTableSingleVal] = useState<FieldKey | FieldKey[] | null>(101);
  const [modalTableMultiVal, setModalTableMultiVal] = useState<FieldKey | FieldKey[] | null>([101, 103]);

  // Batch 3 states
  const [repeaterVal, setRepeaterVal] = useState<MemberRecord[]>([
    { id: 'mem-1', name: 'Ada Lovelace', role: 'Architect' },
    { id: 'mem-2', name: 'Grace Hopper', role: 'Engineer' },
  ]);
  const [repeaterTableVal, setRepeaterTableVal] = useState<MemberRecord[]>([
    { id: 'tbl-1', name: 'Linus Torvalds', role: 'Maintainer' },
    { id: 'tbl-2', name: 'Margaret Hamilton', role: 'Lead' },
  ]);
  const [relRepeaterVal, setRelRepeaterVal] = useState<MemberRecord[]>([
    { id: 'rel-1', name: 'Taylor Otwell', role: 'Owner' },
  ]);
  const [builderVal, setBuilderVal] = useState<BuilderBlockItem[]>([
    {
      id: 'blk-1',
      type: 'hero',
      data: { heading: 'Filament React UI', subheading: 'Production specs with Demo overrides.' },
    },
    {
      id: 'blk-2',
      type: 'text',
      data: { body: 'Drag handles use cursor-move; collapsible headers use cursor-pointer.' },
    },
  ]);
  const [builderPreview, setBuilderPreview] = useState(false);

  const [codeVal, setCodeVal] = useState(INITIAL_CODE_SAMPLE);
  const [codeLang, setCodeLang] = useState<CodeEditorLanguage>('json');
  const [codeWrap, setCodeWrap] = useState(false);

  const [markdownVal, setMarkdownVal] = useState(INITIAL_MARKDOWN_SAMPLE);
  const [richVal, setRichVal] = useState(INITIAL_RICH_HTML);
  const [richExtendedVal, setRichExtendedVal] = useState(
    '<h1>Extended toolbar</h1><p>Every documented Filament tool: headings, alignment, code, highlight, text color, table, grid, details and clear formatting. Click inside a table or grid for its floating toolbar.</p>',
  );
  const [richLoading, setRichLoading] = useState(false);

  const [viewFieldVal, setViewFieldVal] = useState<number>(65);
  const [jsFieldVal, setJsFieldVal] = useState<number>(4);
  const [livewireVal, setLivewireVal] = useState<string>('Synced from embedded widget');
  const [livewireLazy, setLivewireLazy] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      {/* Gallery Header */}
      <header className="sticky top-0 z-20 border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 3 · Forms Batches 1–3 (33/33)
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
                href="/gallery/infolists"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/infolists');
                }}
              >
                /gallery/infolists (9/9)
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Component Gallery — Form Fields (Batches 1–3)
            </h1>
            <p className="text-sm text-fi-muted">
              FIELD_OVERVIEW runtime + Batch 1 (12) + Batch 2 (12) + Batch 3 (Repeater,
              RelationshipRepeater, Builder, CodeEditor, MarkdownEditor, RichEditor, ViewField,
              JsField, LivewireField) across both themes, light/dark, and RTL.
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
                icon="sun"
                onClick={() => setThemeMode('light')}
              >
                Light
              </Button>
              <Button
                size="sm"
                color={themeMode === 'dark' ? 'primary' : 'gray'}
                pressed={themeMode === 'dark'}
                icon="moon"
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

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-6 lg:px-8">
        {/* 1. FieldWrapper — FIELD_OVERVIEW.md */}
        <Section
          heading="FieldWrapper — FIELD_OVERVIEW.md"
          description="Shared anatomy: default label derivation, inlineLabel grid (sm:grid-cols-3), helper text, hint/hintIcon/hintColor/hintActions, required mark suppression when disabled, single error vs showAllValidationMessages list."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <FieldWrapper
              id="demo-fw-full"
              name="workspace_slug"
              required
              helperText="Helper text sits below content and above validation errors."
              hint="Unique ID"
              hintIcon="information-circle"
              hintIconTooltip="Hint icon tooltip"
              hintColor="info"
              hintActions={
                <Link tag="button" size="xs" color="primary">
                  Docs
                </Link>
              }
            >
              <div className="rounded-lg bg-fi-body px-3 py-1.5 text-sm text-fi-text ring-1 ring-fi-ring-surface">
                Derived label from &quot;workspace_slug&quot; + hint row
              </div>
            </FieldWrapper>

            <FieldWrapper
              id="demo-fw-errors"
              name="api_secret"
              label="Multi-error list (showAllValidationMessages)"
              required
              showAllValidationMessages
              error={[
                'Must be at least 24 characters long.',
                'Must contain an uppercase letter.',
                'Must include a numeric character.',
              ]}
            >
              <div className="rounded-lg bg-fi-body px-3 py-1.5 text-sm text-danger-600 ring-1 ring-danger-600 dark:text-danger-400 dark:ring-danger-500">
                Invalid slot preview
              </div>
            </FieldWrapper>

            <FieldWrapper
              id="demo-fw-inline"
              name="inline_field"
              label="Inline label (1/3 + 2/3)"
              inlineLabel
              helperText="Switches to 3-column grid at sm breakpoint."
              required
            >
              <div className="rounded-lg bg-fi-body px-3 py-1.5 text-sm text-fi-text ring-1 ring-fi-ring-surface">
                Content column spans 2/3
              </div>
            </FieldWrapper>

            <FieldWrapper
              id="demo-fw-disabled"
              name="locked_field"
              label="Disabled field (asterisk suppressed)"
              required
              disabled
              helperText="Per FIELD_OVERVIEW, required mark hides when disabled."
            >
              <div className="rounded-lg bg-fi-body px-3 py-1.5 text-sm text-fi-muted ring-1 ring-fi-ring-surface">
                Disabled control slot
              </div>
            </FieldWrapper>
          </Grid>
        </Section>

        {/* 2. TextInput — FORM-001-001 */}
        <Section
          heading="TextInput — FORM-001-001"
          description="Types, affixes (divided & inline), revealable password, copyable token, mask, datalist, number readonly/disabled spin suppression, loading, invalid, disabled."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <TextInput
              name="full_name"
              value={textVal}
              onChange={setTextVal}
              required
              placeholder="Enter full name"
              helperText="Standard required text field."
            />
            <TextInput
              name="email_address"
              type="email"
              value={emailVal}
              onChange={setEmailVal}
              prefixIcon="envelope"
              placeholder="name@example.com"
              hint="Verified"
              hintColor="success"
            />
            <TextInput
              name="password"
              type="password"
              value={passVal}
              onChange={setPassVal}
              revealable
              required
              helperText="Click eye icon to toggle visibility."
            />
            <TextInput
              name="api_token"
              value={copyVal}
              onChange={setCopyVal}
              copyable
              readOnly
              prefixIcon="key"
              helperText="Read-only with clipboard copy action."
            />
            <TextInput
              name="website_url"
              type="url"
              value={urlVal}
              onChange={setUrlVal}
              prefix="https://"
              suffix=".app"
              helperText="Divided prefix/suffix zones."
            />
            <TextInput
              name="phone_masked"
              type="tel"
              value={maskVal}
              onChange={setMaskVal}
              mask="999-999-9999"
              prefixIcon="phone"
              helperText="Simple pattern mask (999-999-9999)."
            />
            <TextInput
              name="quantity"
              type="number"
              value={numVal}
              onChange={setNumVal}
              prefix="Qty"
              inlinePrefix
              min={0}
              max={999}
              helperText="Inline prefix zone."
            />
            <TextInput
              name="city_datalist"
              value={cityVal}
              onChange={setCityVal}
              datalist={['Amsterdam', 'Berlin', 'London', 'Tokyo', 'New York']}
              helperText="Includes native datalist suggestions."
            />
            <TextInput
              name="loading_input"
              value="Checking availability…"
              onChange={() => {}}
              prefixIcon="globe-alt"
              loading
              helperText="Loading swaps prefix icon for spinner."
            />
            <TextInput
              name="invalid_email"
              type="email"
              value={errInputVal}
              onChange={setErrInputVal}
              required
              error="Please enter a valid email address."
            />
            <TextInput
              name="disabled_number"
              type="number"
              value={120}
              onChange={() => {}}
              required
              disabled
              helperText="Disabled hides required mark & spin buttons."
            />
            <TextInput
              name="readonly_number"
              type="number"
              value={99}
              onChange={() => {}}
              readOnly
              helperText="Readonly hides spin buttons."
            />
          </Grid>
        </Section>

        {/* 3. Textarea — FORM-002-001 */}
        <Section
          heading="Textarea — FORM-002-001"
          description="Multi-line plain text input with autosize (.fi-autosizable), disableGrammarly, inline label alignment (sm:pt-1.5), invalid, and disabled."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <Textarea
              name="biography"
              value={bioVal}
              onChange={setBioVal}
              rows={3}
              maxLength={280}
              helperText={`${(bioVal ?? '').length} / 280 characters`}
            />
            <Textarea
              name="autosize_notes"
              label="Autosize notes"
              value={autoVal}
              onChange={setAutoVal}
              autosize
              disableGrammarly
              helperText="Grows automatically with content (resize-none)."
            />
            <Textarea
              name="inline_textarea"
              label="Inline label textarea"
              value={inlineAreaVal}
              onChange={setInlineAreaVal}
              inlineLabel
              rows={2}
              required
            />
            <Textarea
              name="textarea_error"
              label="Validation error"
              value="Too short"
              onChange={() => {}}
              rows={2}
              required
              error="Summary must be at least 30 characters."
            />
            <Textarea
              name="textarea_disabled"
              label="Disabled textarea"
              value="Cannot edit locked notes."
              onChange={() => {}}
              rows={2}
              disabled
            />
          </Grid>
        </Section>

        {/* 4. Select & MultiSelect — FORM-003-001 / FORM-004-001 */}
        <Section
          heading="Select & MultiSelect — FORM-003-001 / FORM-004-001"
          description="Native vs custom rich dropdown: sticky search, grouped options, async debounced search, removable multi-select badges, reorderable drag-and-drop (cursor-move), clear button, create-option Modal hook, disabled (cursor-not-allowed)."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <Select
              name="native_role"
              label="Native single select"
              value={nativeSelectVal}
              onChange={setNativeSelectVal}
              options={ROLE_OPTIONS}
              native
              clearable={false}
              helperText="Uses native <select> when not searchable/multiple."
            />

            <Select
              name="rich_framework"
              label="Searchable grouped select (clearable)"
              value={richSingleVal}
              onChange={setRichSingleVal}
              options={FRAMEWORK_GROUPS}
              searchable
              searchValues
              clearable
              helperText="Sticky search filters labels and values; Go is disabled."
            />

            <Select
              name="async_country"
              label="Async searchable select"
              value={asyncVal}
              onChange={setAsyncVal}
              options={loadCountriesAsync}
              searchable
              searchDebounce={300}
              clearable
              searchingMessage="Searching countries…"
              helperText="Simulated async loader (300ms debounce, 450ms latency)."
            />

            <Select
              name="reorderable_stack"
              label="Multiple + reorderable badges (cursor-move)"
              value={multiSelectTags}
              onChange={setMultiSelectTags}
              options={FRAMEWORK_GROUPS}
              multiple
              searchable
              reorderable
              clearable
              helperText="Drag badges to reorder, click × to remove, or clear all."
            />

            <Select
              name="team_with_create"
              label="Create option modal hook"
              value={teamVal}
              onChange={setTeamVal}
              options={dynamicOptions}
              searchable
              clearable
              createOptionModalHeading="Create new team"
              createOptionForm={({ close }) => (
                <div className="flex flex-col gap-4">
                  <TextInput
                    name="new_team_name"
                    label="Team name"
                    value={newTeamName}
                    onChange={(v) => setNewTeamName(String(v ?? ''))}
                    required
                    placeholder="e.g. Design Systems"
                  />
                  <div className="flex justify-end gap-2">
                    <Button color="gray" onClick={close}>
                      Cancel
                    </Button>
                    <Button
                      color="primary"
                      onClick={() => {
                        const trimmed = newTeamName.trim();
                        if (!trimmed) return;
                        const slug = trimmed.toLowerCase().replace(/\s+/g, '-');
                        setDynamicOptions((prev) => [
                          ...prev,
                          { value: slug, label: trimmed },
                        ]);
                        setTeamVal(slug);
                        setNewTeamName('');
                        close();
                      }}
                    >
                      Create team
                    </Button>
                  </div>
                </div>
              )}
              helperText="Click the + suffix button to open the modal."
            />

            <Select
              name="select_error"
              label="Invalid select"
              value={null}
              onChange={() => {}}
              options={ROLE_OPTIONS}
              searchable
              required
              error="Please choose a workspace role."
            />

            <Select
              name="select_disabled"
              label="Disabled rich select (cursor-not-allowed)"
              value="react"
              onChange={() => {}}
              options={FRAMEWORK_GROUPS}
              searchable
              disabled
              helperText="Hover trigger to verify cursor-not-allowed + opacity-70."
            />

            <Select
              name="select_top"
              label="Dropdown position='top' + wrapOptionLabels"
              value={richSingleVal}
              onChange={setRichSingleVal}
              options={[
                {
                  value: 'long1',
                  label:
                    'Very long option label that wraps cleanly across multiple lines when wrapOptionLabels is enabled',
                },
                {
                  value: 'long2',
                  label: 'Compact second option',
                },
              ]}
              position="top"
              wrapOptionLabels
              clearable
            />

            <MultiSelect
              name="deprecated_multiselect"
              label="MultiSelect (FORM-004-001 · Deprecated alias)"
              value={deprecatedMultiVal}
              onChange={setDeprecatedMultiVal}
              options={SKILL_OPTIONS}
              searchable
              helperText="Delegates directly to <Select multiple />."
            />
          </Grid>
        </Section>

        {/* 5. Checkbox — FORM-005-001 */}
        <Section
          heading="Checkbox — FORM-005-001"
          description="Inline vs stacked layout, indeterminate state, required/accepted, invalid, and disabled."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <Checkbox
              name="requires_shipping"
              label="Requires shipping"
              checked={chkInline}
              onChange={setChkInline}
              helperText="Inline labelPrefix placement (default)."
            />
            <Checkbox
              name="stacked_checkbox"
              label="Stacked label checkbox"
              checked={chkStacked}
              onChange={setChkStacked}
              inline={false}
              helperText="Label above box when inline={false}."
            />
            <Checkbox
              name="indeterminate_checkbox"
              label="Indeterminate selection"
              checked={chkIndeterminate}
              indeterminate={!chkIndeterminate}
              onChange={setChkIndeterminate}
              helperText="DOM indeterminate property synced via ref."
            />
            <Checkbox
              name="accept_terms"
              label="Accept terms of service"
              checked={chkTerms}
              onChange={setChkTerms}
              accepted
              error={!chkTerms ? 'You must accept the terms to continue.' : undefined}
            />
            <Checkbox
              name="disabled_checked"
              label="Disabled (checked)"
              checked
              onChange={() => {}}
              disabled
            />
            <Checkbox
              name="disabled_unchecked"
              label="Disabled (unchecked)"
              checked={false}
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 6. CheckboxList — FORM-006-001 */}
        <Section
          heading="CheckboxList — FORM-006-001"
          description="Searchable multi-select checkbox list with bulk Select all / Deselect all, descriptions, row/column grid directions, disabled option grays, invalid, and fully disabled."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <CheckboxList
              name="skills"
              label="Skills (searchable, bulk toggleable, 2-col row grid)"
              value={skillsVal}
              onChange={setSkillsVal}
              options={SKILL_OPTIONS}
              columns={2}
              searchable
              bulkToggleable
              helperText={`Selected: ${skillsVal.length} item(s). SQL Optimization is disabled.`}
            />
            <CheckboxList
              name="skills_col"
              label="Column-direction multi-column layout"
              value={skillsColVal}
              onChange={setSkillsColVal}
              options={SKILL_OPTIONS}
              columns={2}
              gridDirection="column"
              error={skillsColVal.length < 2 ? 'Select at least 2 tracks.' : undefined}
            />
            <CheckboxList
              name="skills_disabled"
              label="Disabled CheckboxList"
              value={['ts', 'rtl']}
              onChange={() => {}}
              options={SKILL_OPTIONS.slice(0, 4)}
              columns={2}
              disabled
            />
          </Grid>
        </Section>

        {/* 7. Toggle — FORM-007-001 */}
        <Section
          heading="Toggle — FORM-007-001"
          description="Switch field wrapping primitive Toggle (PRIM-028-001) with inline/stacked layout, semantic colors, knob icons, inlineLabel alignment, invalid, and disabled."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <Toggle
              name="is_visible"
              label="Visible in catalog"
              checked={togVisible}
              onChange={setTogVisible}
              onColor="success"
              helperText="Inline labelPrefix toggle (default)."
            />
            <Toggle
              name="stacked_toggle"
              label="Stacked toggle"
              checked={togStacked}
              onChange={setTogStacked}
              inline={false}
              helperText="Label above switch."
            />
            <Toggle
              name="icon_toggle"
              label="With on/off icons"
              checked={togIcons}
              onChange={setTogIcons}
              onIcon="check"
              offIcon="x-mark"
              onColor="primary"
              offColor="danger"
            />
            <Toggle
              name="inline_label_toggle"
              label="Inline label grid"
              checked={togInlineLabel}
              onChange={setTogInlineLabel}
              inlineLabel
              inline={false}
              helperText="Aligns label sm:pt-0.5."
            />
            <Toggle
              name="toggle_error"
              label="Enable audit logging"
              checked={false}
              onChange={() => {}}
              accepted
              error="Audit logging is required for this workspace."
            />
            <Toggle
              name="toggle_disabled"
              label="Disabled switch (on)"
              checked
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 8. ToggleButtons — FORM-008-001 */}
        <Section
          heading="ToggleButtons — FORM-008-001"
          description="Segmented ButtonGroup or ungrouped toggle buttons, inline, fullWidth, multiple, boolean preset, hidden labels with tooltips, icons/colors, disabled, and invalid."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <ToggleButtons
              name="status_grouped"
              label="Grouped segmented status"
              value={tbGrouped}
              onChange={setTbGrouped}
              options={STATUS_OPTIONS}
              grouped
              helperText="Archived option is disabled."
            />
            <ToggleButtons
              name="status_ungrouped"
              label="Ungrouped inline buttons"
              value={tbUngrouped}
              onChange={setTbUngrouped}
              options={STATUS_OPTIONS}
              inline
            />
            <ToggleButtons
              name="status_multi"
              label="Multiple selection (fullWidth)"
              value={tbMulti}
              onChange={setTbMulti}
              options={STATUS_OPTIONS.slice(0, 3)}
              multiple
              grouped
              fullWidth
            />
            <ToggleButtons
              name="is_approved"
              label="Boolean Yes/No preset"
              value={tbBool}
              onChange={setTbBool}
              boolean
              grouped
            />
            <ToggleButtons
              name="status_icon_only"
              label="Hidden button labels (icon + tooltip)"
              value={tbHiddenLabels}
              onChange={setTbHiddenLabels}
              options={STATUS_OPTIONS.slice(0, 3)}
              hiddenButtonLabels
              grouped
            />
            <ToggleButtons
              name="status_error"
              label="Validation error"
              value={null}
              onChange={() => {}}
              options={STATUS_OPTIONS.slice(0, 3)}
              grouped
              required
              error="Select a status before saving."
            />
          </Grid>
        </Section>

        {/* 9. Radio — FORM-009-001 */}
        <Section
          heading="Radio — FORM-009-001"
          description="Single choice radio list/grid with descriptions, inline wrap, boolean preset, disabled option grays, invalid, and fully disabled."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <Radio
              name="priority"
              label="Priority (descriptions + disabled option)"
              value={radioVal}
              onChange={setRadioVal}
              options={PRIORITY_OPTIONS}
              helperText="Critical option is disabled."
            />
            <Radio
              name="priority_inline"
              label="Inline radio group"
              value={radioInlineVal}
              onChange={setRadioInlineVal}
              options={PRIORITY_OPTIONS.slice(0, 3).map(({ value, label }) => ({
                value,
                label,
              }))}
              inline
            />
            <Radio
              name="radio_boolean"
              label="Boolean Yes/No radio"
              value={radioBoolVal}
              onChange={setRadioBoolVal}
              boolean
              inline
            />
            <Radio
              name="radio_error"
              label="Validation error"
              value={null}
              onChange={() => {}}
              options={PRIORITY_OPTIONS.slice(0, 2)}
              required
              error="Choose a priority level."
            />
            <Radio
              name="radio_disabled"
              label="Disabled Radio group"
              value="medium"
              onChange={() => {}}
              options={PRIORITY_OPTIONS.slice(0, 3)}
              disabled
            />
          </Grid>
        </Section>

        {/* 10. Hidden & Placeholder — FORM-024-001 / FORM-029-001 */}
        <Section
          heading="Hidden & Placeholder — FORM-024-001 / FORM-029-001"
          description="Hidden carries non-visual state in <input type='hidden' class='fi-fo-hidden'>. Placeholder (deprecated) displays read-only labelled content inside FieldWrapper."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <div className="flex flex-col gap-3 rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-fi-text">
                  Hidden carrier (FORM-024-001)
                </span>
                <Badge color="gray" size="sm">
                  Non-visual
                </Badge>
              </div>
              <Hidden name="tenant_id" value={hiddenVal} />
              <p className="font-mono text-xs text-fi-muted">
                &lt;input type=&quot;hidden&quot; name=&quot;tenant_id&quot;
                class=&quot;fi-fo-hidden&quot; value=&quot;{hiddenVal}&quot; /&gt;
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="xs"
                  color="gray"
                  onClick={() =>
                    setHiddenVal((prev) =>
                      prev === 'tenant_demo_42' ? 'tenant_prod_99' : 'tenant_demo_42'
                    )
                  }
                >
                  Toggle hidden value
                </Button>
              </div>
            </div>

            <Placeholder
              name="audit_notice"
              label="Placeholder (FORM-029-001 · Deprecated)"
              helperText="Prefer schema Text / TextEntry with state() in new code."
              hint="Read-only"
              hintIcon="information-circle"
              content={
                <span className="inline-flex items-center gap-2">
                  <Icon name="shield-check" size="sm" className="text-success-600 dark:text-success-400" />
                  Last synced 2 minutes ago from workspace state.
                </span>
              }
            />
          </Grid>
        </Section>

        {/* ================================================================
            BATCH 2 — Pickers, Slider, Tags, KeyValue, OTP, Upload, Selects
           ================================================================ */}
        <div className="border-t border-fi-border pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="info" size="sm">
              Forms Batch 2 (12/12)
            </Badge>
            <h2 className="text-xl font-bold tracking-tight text-fi-text">
              Pickers, Complex Inputs, Upload &amp; Table Select Contracts
            </h2>
          </div>
        </div>

        {/* 11. DatePicker / DateTimePicker / TimePicker — FORM-011-001 / FORM-010-001 / FORM-012-001 */}
        <Section
          heading="DatePicker, DateTimePicker & TimePicker — FORM-011-001 / FORM-010-001 / FORM-012-001"
          description="Production panel: month select + year input header (no chevrons), empty out-of-month cells, disabled dates (opacity-50), cursor-pointer day cells, hour/minute/second number inputs (seconds on by default, wrap past bounds), Backspace clears, and native input mode."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <DatePicker
              name="due_date"
              label="DatePicker (disabled dates & minDate)"
              value={dateVal}
              onChange={setDateVal}
              minDate="2026-12-05"
              disabledDates={['2026-12-25', '2026-12-26']}
              required
              helperText={`Value: ${dateVal ?? 'null'} (Dec 25-26 & < Dec 5 disabled)`}
            />
            <DateTimePicker
              name="completed_at"
              label="DateTimePicker (seconds, production default)"
              value={dateTimeVal}
              onChange={setDateTimeVal}
              seconds
              helperText={`Value: ${dateTimeVal ?? 'null'}`}
            />
            <DateTimePicker
              name="starts_at"
              label="DateTimePicker (without seconds)"
              value={dateTimeNoSecVal}
              onChange={setDateTimeNoSecVal}
              seconds={false}
              helperText={`Value: ${dateTimeNoSecVal ?? 'null'}`}
            />
            <TimePicker
              name="start_time"
              label="TimePicker (HH:mm, minutesStep 5)"
              value={timeVal}
              onChange={setTimeVal}
              seconds={false}
              minutesStep={5}
              helperText={`Value: ${timeVal ?? 'null'}`}
            />
            <TimePicker
              name="exact_time"
              label="TimePicker (seconds, production default)"
              value={timeSecVal}
              onChange={setTimeSecVal}
              seconds
            />
            <DatePicker
              name="native_date"
              label="Native date input"
              value={nativeDateVal}
              onChange={setNativeDateVal}
              native
              helperText="Uses browser <input type='date'>."
            />
            <DatePicker
              name="date_error"
              label="Validation error"
              value={null}
              onChange={() => {}}
              required
              error="A due date is required."
            />
            <DatePicker
              name="date_disabled"
              label="Disabled DatePicker"
              value="2026-12-21"
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 12. ColorPicker — FORM-022-001 */}
        <Section
          heading="ColorPicker — FORM-022-001"
          description="Text input + preview dot (size-5 rounded-full); focusing the input opens the vanilla-colorful panel (saturation/value area + hue slider, alpha slider for rgba only). Format is fixed per field like hex()/rgb()/rgba()/hsl() — no swatches or format switcher in production."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <ColorPicker
              name="brand_hex"
              label="Hex format"
              value={colorHexVal}
              onChange={setColorHexVal}
              format="hex"
              required
              helperText="Focus the input or click the dot to open the picker panel."
            />
            <ColorPicker
              name="danger_rgb"
              label="RGB format"
              value={colorRgbVal}
              onChange={setColorRgbVal}
              format="rgb"
            />
            <ColorPicker
              name="accent_rgba"
              label="RGBA format (with alpha)"
              value={colorRgbaVal}
              onChange={setColorRgbaVal}
              format="rgba"
            />
            <ColorPicker
              name="badge_hsl"
              label="HSL format"
              value={colorHslVal}
              onChange={setColorHslVal}
              format="hsl"
            />
            <ColorPicker
              name="color_empty"
              label="Empty swatch ring"
              value={colorEmptyVal}
              onChange={setColorEmptyVal}
              placeholder="Pick a color"
            />
            <ColorPicker
              name="color_error"
              label="Validation error"
              value="invalid"
              onChange={() => {}}
              error="Enter a valid color value."
            />
            <ColorPicker
              name="color_disabled"
              label="Disabled ColorPicker"
              value="hsl(217, 91%, 60%)"
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 13. Slider — FORM-023-001 */}
        <Section
          heading="Slider — FORM-023-001"
          description="Real noUiSlider 15.8.1 (the library Filament bundles) with Filament slider.css overrides: 34x28px handles, tooltips left of vertical handles, pips, keyboard, invalid and disabled states."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <Slider
              name="volume"
              label="Single handle (pips + tooltips)"
              value={sliderSingleVal}
              onChange={setSliderSingleVal}
              min={0}
              max={100}
              step={5}
              pips
              tooltips
              required
              helperText={`Value: ${Array.isArray(sliderSingleVal) ? sliderSingleVal.join(', ') : sliderSingleVal}`}
            />
            <Slider
              name="budget_range"
              label="Multi-handle range slider"
              value={sliderRangeVal}
              onChange={setSliderRangeVal}
              min={0}
              max={100}
              step={5}
              minDifference={10}
              pips={{ count: 5, format: (v) => `${v}%` }}
              tooltips
              helperText={`Range: ${Array.isArray(sliderRangeVal) ? sliderRangeVal.join(' – ') : sliderRangeVal}`}
            />
            <Slider
              name="vertical_gain"
              label="Vertical orientation (with tooltips)"
              value={sliderVertVal}
              onChange={setSliderVertVal}
              min={0}
              max={100}
              step={10}
              vertical
              tooltips
              helperText={`Value: ${Array.isArray(sliderVertVal) ? sliderVertVal.join(', ') : sliderVertVal} — tooltip sits left of the handle (ms-10)`}
            />
            <div className="grid gap-4">
              <Slider
                name="slider_error"
                label="Validation error"
                value={15}
                onChange={() => {}}
                min={0}
                max={100}
                error="Minimum threshold must be at least 25."
              />
              <Slider
                name="slider_disabled"
                label="Disabled Slider"
                value={50}
                onChange={() => {}}
                min={0}
                max={100}
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 14. TagsInput — FORM-021-001 */}
        <Section
          heading="TagsInput — FORM-021-001"
          description="Tag badges via primitive Badge (PRIM-003-001), comma/Enter commit, autocomplete suggestions, tagPrefix/tagSuffix, drag reorder (cursor-move), invalid, and disabled (border-t-0, delete hidden)."
          contained
        >
          <Grid columns={{ default: 1, md: 2 }}>
            <TagsInput
              name="tags"
              label="Reorderable tags (with suggestions)"
              value={tagsVal}
              onChange={setTagsVal}
              suggestions={SAMPLE_TAG_SUGGESTIONS}
              reorderable
              required
              placeholder="Add tag..."
              helperText="Type comma or Enter. Drag badges to reorder (cursor-move)."
            />
            <TagsInput
              name="release_tags"
              label="Prefixed tags (success color)"
              value={tagsPrefixedVal}
              onChange={setTagsPrefixedVal}
              tagPrefix="#"
              color="success"
              placeholder="Add label..."
            />
            <TagsInput
              name="tags_error"
              label="Validation error"
              value={[]}
              onChange={() => {}}
              required
              error="Add at least one tag."
            />
            <TagsInput
              name="tags_disabled"
              label="Disabled TagsInput"
              value={['locked', 'archived']}
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 15. KeyValue — FORM-020-001 */}
        <Section
          heading="KeyValue — FORM-020-001"
          description="Two-column editable table with font-mono inputs, drag reorder handle (cursor-move), add/delete row actions, invalid, and disabled states."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <KeyValue
              name="metadata"
              label="Metadata (reorderable)"
              value={kvVal}
              onChange={setKvVal}
              keyLabel="Property"
              valueLabel="Value"
              keyPlaceholder="e.g. env"
              valuePlaceholder="e.g. production"
              reorderable
              required
              helperText={`Entries: ${Object.keys(kvVal).length}`}
            />
            <div className="grid gap-4">
              <KeyValue
                name="kv_error"
                label="Validation error"
                value={{ api_mode: 'sandbox' }}
                onChange={() => {}}
                error="At least two configuration keys are required."
              />
              <KeyValue
                name="kv_disabled"
                label="Disabled KeyValue"
                value={{ region: 'eu-west-1', tier: 'standard' }}
                onChange={() => {}}
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 16. OneTimeCodeInput — FORM-025-001 */}
        <Section
          heading="OneTimeCodeInput — FORM-025-001"
          description="Field wrapper around primitive InputOneTimeCode (PRIM-016-001) supporting auto-advance, backspace retreat, paste distribution, and onComplete callback."
          contained
        >
          <Grid columns={{ default: 1, md: 2, xl: 3 }}>
            <OneTimeCodeInput
              name="otp_code"
              label="Verification code (6 digits)"
              value={otpVal}
              onChange={setOtpVal}
              onComplete={(code) => setOtpCompleted(code)}
              required
              helperText={
                otpCompleted
                  ? `Completed code: ${otpCompleted}`
                  : 'Enter or paste 6 digits.'
              }
            />
            <OneTimeCodeInput
              name="otp_error"
              label="Invalid code"
              value="123456"
              onChange={() => {}}
              error="The verification code is invalid or expired."
            />
            <OneTimeCodeInput
              name="otp_disabled"
              label="Disabled OTP"
              value="987654"
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 17. FileUpload — FORM-013-001 (+ BaseFileUpload) */}
        <Section
          heading="FileUpload — FORM-013-001 (BaseFileUpload)"
          description="Real FilePond 4.32.7 (the library Filament bundles) with validate-type/size, image-preview and EXIF plugins: drag & drop, image cards, progress, compact/grid (card)/avatar layouts, and drag reorder (cursor-grab)."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <FileUpload
              name="receipt"
              label="Single file upload (compact, max 5 MB)"
              value={fileSingleVal}
              onChange={setFileSingleVal}
              accept={['image/*', '.pdf', '.txt']}
              maxSizeKb={5120}
              openable
              downloadable
              required
              helperText="Local browser preview only — no server uploads."
            />
            <FileUpload
              name="gallery_files"
              label="Team members (card mode) — image grid, reorderable"
              value={fileMultiVal}
              onChange={setFileMultiVal}
              multiple
              image
              maxFiles={4}
              panelLayout="grid"
              reorderable
              openable
              downloadable
              helperText="Grid panel layout: cards at 50% width, 33.33% on large screens. Drag cards to reorder; accepts up to 4 images."
            />
            <FileUpload
              name="avatar"
              label="Avatar (compact circle, w-32)"
              value={fileAvatarVal}
              onChange={setFileAvatarVal}
              avatar
              alignment="start"
            />
            <div className="grid gap-4">
              <FileUpload
                name="upload_error"
                label="Validation error"
                value={null}
                onChange={() => {}}
                required
                error="Please attach a signed receipt."
              />
              <FileUpload
                name="upload_disabled"
                label="Disabled FileUpload"
                value={null}
                onChange={() => {}}
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 18. MorphToSelect — FORM-026-001 */}
        <Section
          heading="MorphToSelect — FORM-026-001"
          description="Polymorphic belongs-to picker composing FieldWrapper + type selector (Select or ToggleButtons) + dependent record key Select. Switching type clears the record key cleanly."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <MorphToSelect
              name="commentable"
              label="Type as Select (searchable record)"
              value={morphSelectVal}
              onChange={setMorphSelectVal}
              types={MORPH_TYPES}
              searchable
              required
              helperText={`Value: ${morphSelectVal ? `${morphSelectVal.type} #${morphSelectVal.id ?? 'null'}` : 'null'}`}
            />
            <MorphToSelect
              name="attachable"
              label="Type as ToggleButtons"
              value={morphToggleVal}
              onChange={setMorphToggleVal}
              types={MORPH_TYPES}
              typeAsToggleButtons
              helperText={`Value: ${morphToggleVal ? `${morphToggleVal.type} #${morphToggleVal.id ?? 'null'}` : 'null'}`}
            />
            <MorphToSelect
              name="morph_error"
              label="Validation error"
              value={null}
              onChange={() => {}}
              types={MORPH_TYPES}
              required
              error="Select both a type and a related record."
            />
            <MorphToSelect
              name="morph_disabled"
              label="Disabled MorphToSelect"
              value={{ type: 'product', id: 'pr1' }}
              onChange={() => {}}
              types={MORPH_TYPES}
              disabled
            />
          </Grid>
        </Section>

        {/* 19. TableSelect & ModalTableSelect — FORM-028-001 / FORM-027-001 */}
        <Section
          heading="TableSelect & ModalTableSelect — FORM-028-001 / FORM-027-001"
          description="Documented placeholder table contracts matching EmbeddedTable (SCHEMA-013-001) until the tables engine lands in a later batch. No invented table behavior."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <TableSelect
              name="customers_inline"
              label="TableSelect (multiple, placeholder contract)"
              value={tableSelectVal}
              onChange={setTableSelectVal}
              multiple
              tableName="CustomersTable"
              selectedLabels={TABLE_SELECT_LABELS}
              helperText="Remove badges or supply a renderTable prop when the tables engine lands."
            />
            <div className="grid gap-4">
              <ModalTableSelect
                name="customer_modal_single"
                label="ModalTableSelect (single)"
                value={modalTableSingleVal}
                onChange={setModalTableSingleVal}
                tableName="CustomersTable"
                selectedLabels={TABLE_SELECT_LABELS}
                actionLabel="Choose customer"
                modalHeading="Select customer"
                helperText="Opens Modal (PRIM-024-001) with placeholder table contract."
              />
              <ModalTableSelect
                name="customers_modal_multi"
                label="ModalTableSelect (multiple, badges)"
                value={modalTableMultiVal}
                onChange={setModalTableMultiVal}
                multiple
                badge
                badgeColor="info"
                tableName="CustomersTable"
                selectedLabels={TABLE_SELECT_LABELS}
                actionLabel="Manage customers"
                modalHeading="Select customers"
              />
              <ModalTableSelect
                name="customers_modal_error"
                label="Validation error"
                value={null}
                onChange={() => {}}
                required
                error="At least one customer is required."
              />
              <ModalTableSelect
                name="customers_modal_disabled"
                label="Disabled ModalTableSelect"
                value={101}
                onChange={() => {}}
                selectedLabels={TABLE_SELECT_LABELS}
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 20. Repeater — FORM-017-001 */}
        <Section
          heading="Repeater — FORM-017-001"
          description="Card and table modes with add, clone, delete, addBetween, collapsible headers (cursor-pointer), drag reorder handles (cursor-move), and min/max guards."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <Repeater<MemberRecord>
              name="members"
              label="Team members (card mode)"
              value={repeaterVal}
              onChange={setRepeaterVal}
              createItem={() => ({
                id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: '',
                role: 'Contributor',
              })}
              renderItem={(item, _idx, updateItem) => (
                <Grid columns={{ default: 1, md: 2 }}>
                  <TextInput
                    name={`member_name_${item.id}`}
                    label="Name"
                    value={item.name}
                    onChange={(v) => updateItem({ name: String(v ?? '') })}
                    placeholder="Full name"
                  />
                  <TextInput
                    name={`member_role_${item.id}`}
                    label="Role"
                    value={item.role}
                    onChange={(v) => updateItem({ role: String(v ?? '') })}
                    placeholder="Role"
                  />
                </Grid>
              )}
              itemLabel={(item, idx) => item.name || `Member ${idx + 1}`}
              itemNumbers
              collapsible
              cloneable
              addBetween
              labelBetweenItems="OR"
              reorderable="both"
              minItems={1}
              maxItems={5}
              addActionLabel="Add member"
              required
              helperText={`Count: ${repeaterVal.length}/5. Try dragging handles, reordering, cloning, collapsing, or inserting between items.`}
            />

            <div className="grid gap-6">
              <Repeater<MemberRecord>
                name="members_table"
                label="Table mode (tableColumns)"
                value={repeaterTableVal}
                onChange={setRepeaterTableVal}
                createItem={() => ({
                  id: `tbl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  name: '',
                  role: '',
                })}
                tableColumns={REPEATER_TABLE_COLUMNS}
                renderTableCell={(item, _idx, column, updateItem) => (
                  <TextInput
                    name={`tbl_${column.key}_${item.id}`}
                    disableLabel
                    value={column.key === 'name' ? item.name : item.role}
                    onChange={(v) =>
                      updateItem(
                        column.key === 'name'
                          ? { name: String(v ?? '') }
                          : { role: String(v ?? '') }
                      )
                    }
                    placeholder={column.label}
                  />
                )}
                renderItem={() => null}
                reorderable="buttons"
                addActionLabel="Add row"
                helperText="Exact table-mode cell CSS is TODO-VERIFY per spec §5 & §13."
              />

              <Repeater<MemberRecord>
                name="members_error"
                label="Validation error"
                value={[]}
                onChange={() => {}}
                createItem={() => ({ id: 'err-1', name: '', role: '' })}
                renderItem={() => null}
                required
                error="Add at least one team member."
              />

              <Repeater<MemberRecord>
                name="members_disabled"
                label="Disabled Repeater"
                value={[{ id: 'dis-1', name: 'Locked Member', role: 'Admin' }]}
                onChange={() => {}}
                createItem={() => ({ id: 'dis-2', name: '', role: '' })}
                renderItem={(item) => (
                  <TextInput
                    name="locked_member_name"
                    label="Name"
                    value={item.name}
                    onChange={() => {}}
                    disabled
                  />
                )}
                collapsible
                cloneable
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 21. RelationshipRepeater — FORM-018-001 (Deprecated alias) */}
        <Section
          heading="RelationshipRepeater — FORM-018-001 (Deprecated Alias)"
          description="Thin compatibility wrapper delegating directly to Repeater with a relationship metadata marker."
          contained
        >
          <RelationshipRepeater<MemberRecord>
            name="related_members"
            label="Related owners (alias)"
            relationship="owners"
            value={relRepeaterVal}
            onChange={setRelRepeaterVal}
            createItem={() => ({
              id: `rel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: '',
              role: 'Owner',
            })}
            renderItem={(item, _idx, updateItem) => (
              <Grid columns={{ default: 1, md: 2 }}>
                <TextInput
                  name={`rel_name_${item.id}`}
                  label="Owner name"
                  value={item.name}
                  onChange={(v) => updateItem({ name: String(v ?? '') })}
                />
                <TextInput
                  name={`rel_role_${item.id}`}
                  label="Role"
                  value={item.role}
                  onChange={(v) => updateItem({ role: String(v ?? '') })}
                />
              </Grid>
            )}
            itemLabel={(item) => item.name || 'New owner'}
            compact
            addActionLabel="Add owner"
          />
        </Section>

        {/* 22. Builder — FORM-019-001 */}
        <Section
          heading="Builder — FORM-019-001"
          description="Heterogeneous block list with searchable block picker grid, per-block maxItems enforcement, addBetween, blockPreviews chrome stripping, drag handles (cursor-move), and collapsible headers (cursor-pointer)."
          contained
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Toggle
              name="builder_preview_mode"
              label="Preview mode (blockPreviews)"
              checked={builderPreview}
              onChange={setBuilderPreview}
              inlineLabel
            />
          </div>
          <Grid columns={{ default: 1, lg: 2 }}>
            <Builder
              name="page_blocks"
              label="Page content blocks"
              value={builderVal}
              onChange={setBuilderVal}
              blocks={GALLERY_BUILDER_BLOCKS}
              searchablePicker
              pickerColumns={2}
              blockPreviews={builderPreview}
              blockNumbers
              collapsible
              cloneable
              addBetween
              reorderable="both"
              addActionLabel="Add block"
              required
              helperText="Hero block has maxItems=1 and disables in the picker once added."
            />
            <div className="grid gap-6">
              <Builder
                name="blocks_error"
                label="Validation error"
                value={[]}
                onChange={() => {}}
                blocks={GALLERY_BUILDER_BLOCKS}
                required
                error="Insert at least one content block."
              />
              <Builder
                name="blocks_disabled"
                label="Disabled Builder"
                value={[
                  {
                    id: 'blk-dis-1',
                    type: 'text',
                    data: { body: 'This builder is locked.' },
                  },
                ]}
                onChange={() => {}}
                blocks={GALLERY_BUILDER_BLOCKS}
                collapsible
                cloneable
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 23. CodeEditor — FORM-016-001 */}
        <Section
          heading="CodeEditor — FORM-016-001"
          description="Client-side editor surface matching .fi-fo-code-editor / .cm-editor gutter styling with synced line numbers, Tab indentation, wrap toggle, and all 13 documented language identifiers (no unpinned @codemirror/* packages guessed)."
          contained
        >
          <div className="mb-4 flex flex-wrap items-end gap-4">
            <div className="w-48">
              <Select
                name="code_language_select"
                label="Language enum (13)"
                value={codeLang}
                onChange={(v) => setCodeLang((v ?? 'json') as CodeEditorLanguage)}
                options={CODE_LANGUAGE_OPTIONS}
              />
            </div>
            <Toggle
              name="code_wrap_toggle"
              label="Wrap lines"
              checked={codeWrap}
              onChange={setCodeWrap}
              inlineLabel
            />
          </div>
          <Grid columns={{ default: 1, lg: 2 }}>
            <CodeEditor
              name="config_json"
              label="Configuration"
              value={codeVal}
              onChange={setCodeVal}
              language={codeLang}
              wrap={codeWrap}
              required
              helperText="Press Tab inside the editor to indent (2 spaces — TODO-VERIFY). Syntax highlighting packages are TODO-VERIFY."
            />
            <div className="grid gap-6">
              <CodeEditor
                name="code_error"
                label="Validation error"
                value="{ invalid"
                onChange={() => {}}
                language="json"
                error="Invalid JSON syntax."
              />
              <CodeEditor
                name="code_disabled"
                label="Disabled CodeEditor"
                value="const locked = true;"
                onChange={() => {}}
                language="javascript"
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 24. MarkdownEditor — FORM-015-001 */}
        <Section
          heading="MarkdownEditor — FORM-015-001"
          description="EasyMDE/CodeMirror surface exactly as Filament ships it: bold/italic/strike/link, heading, blockquote/code block/lists, table/attach files (drag-and-drop images), undo/redo. No write/preview tabs — Filament disables preview and side-by-side. Disabled renders static prose."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <MarkdownEditor
              name="release_notes"
              label="Release notes"
              value={markdownVal}
              onChange={setMarkdownVal}
              required
              helperText="Markdown source editing with inline image previews; drop an image to attach it."
            />
            <div className="grid gap-6">
              <MarkdownEditor
                name="md_error"
                label="Validation error"
                value=""
                onChange={() => {}}
                error="Release notes cannot be empty."
              />
              <MarkdownEditor
                name="md_disabled"
                label="Disabled MarkdownEditor"
                value={'## Disabled **markdown**\n\nRendered as static prose, like Filament — no toolbar.\n\n| Column | Value |\n| --- | --- |\n| Shape | fi-disabled |'}
                onChange={() => {}}
                disabled
              />
            </div>
          </Grid>
        </Section>

        {/* 25. RichEditor — FORM-014-001 */}
        <Section
          heading="RichEditor — FORM-014-001"
          description="TipTap WYSIWYG with Filament default toolbar (bold…link, h2/h3, alignment, blockquote/code block/lists, table/attach/custom blocks/merge tags, undo/redo), floating table/grid toolbars, side panels and action modals."
          contained
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Toggle
              name="rich_loading_toggle"
              label="Simulate loading toolbar (cursor-wait)"
              checked={richLoading}
              onChange={setRichLoading}
              inlineLabel
            />
          </div>
          <Grid columns={{ default: 1, lg: 2 }}>
            <RichEditor
              name="body_html"
              label="Article body"
              value={richVal}
              onChange={setRichVal}
              mergeTags={RICH_MERGE_TAGS}
              customBlocks={RICH_CUSTOM_BLOCKS}
              loading={richLoading}
              required
              helperText="Open the custom blocks / merge tags panels from the toolbar; insert a table, then click inside it for the floating table toolbar."
            />
            <div className="grid gap-6">
              <RichEditor
                name="rich_error"
                label="Validation error"
                value=""
                onChange={() => {}}
                error="Article body is required."
              />
              <RichEditor
                name="rich_disabled"
                label="Disabled RichEditor"
                value="<p>Locked rich text content.</p>"
                onChange={() => {}}
                disabled
              />
            </div>
          </Grid>
          <div className="mt-6">
            <RichEditor
              name="body_extended"
              label="Extended toolbar (all documented tools)"
              value={richExtendedVal}
              onChange={setRichExtendedVal}
              customTextColors
              searchableCustomBlocks
              customBlocks={RICH_CUSTOM_BLOCKS}
              mergeTags={RICH_MERGE_TAGS}
              toolbarButtons={[
                ['bold', 'italic', 'underline', 'strike', 'subscript', 'superscript', 'link', 'textColor', 'highlight', 'code'],
                [
                  {
                    label: 'Paragraph',
                    textualButtons: true,
                    buttons: ['paragraph', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
                  },
                ],
                [
                  {
                    label: 'Alignment',
                    buttons: ['alignStart', 'alignCenter', 'alignEnd', 'alignJustify'],
                  },
                ],
                ['blockquote', 'codeBlock', 'bulletList', 'orderedList', 'small', 'lead'],
                ['table', 'attachFiles', 'grid', 'details', 'horizontalRule', 'customBlocks', 'mergeTags'],
                ['clearFormatting', 'undo', 'redo'],
              ]}
              helperText="Dropdown button groups, text color / highlight / grid / details tools, and the full table + grid floating toolbars."
            />
          </div>
        </Section>

        {/* 26. ViewField & JsField — FORM-030-001 / FORM-031-001 */}
        <Section
          heading="ViewField & JsField — FORM-030-001 / FORM-031-001"
          description="Documented React translation contracts inside FieldWrapper with controlled renderers and Callout fallbacks when omitted."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <ViewField<number>
              name="completion_meter"
              label="ViewField (custom React render)"
              value={viewFieldVal}
              onChange={setViewFieldVal}
              required
              helperText={`Current value: ${viewFieldVal}%`}
              render={({ id, value, onChange, disabled, describedBy }) => (
                <div
                  id={id}
                  aria-describedby={describedBy}
                  className="flex flex-col gap-3 rounded-lg border border-fi-border bg-fi-surface p-3"
                >
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-fi-body">
                    <div
                      className="h-full rounded-full bg-primary-600 transition-all"
                      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="xs"
                      color="gray"
                      disabled={disabled || value <= 0}
                      onClick={() => onChange(Math.max(0, value - 10))}
                    >
                      -10%
                    </Button>
                    <Button
                      size="xs"
                      color="primary"
                      disabled={disabled || value >= 100}
                      onClick={() => onChange(Math.min(100, value + 10))}
                    >
                      +10%
                    </Button>
                    <span className="ms-auto text-xs font-medium text-fi-muted">{value}%</span>
                  </div>
                </div>
              )}
            />

            <JsField<number>
              name="priority_score"
              label="JsField (configuration-driven renderer)"
              value={jsFieldVal}
              onChange={setJsFieldVal}
              configuration={{ max: 5 }}
              renderer={JsPriorityRenderer}
              helperText="Receives configuration alongside value/onChange and accessibility props."
            />

            <ViewField<string>
              name="view_missing"
              label="ViewField (omitted renderer fallback)"
              value=""
              onChange={() => {}}
              error="Example validation message."
            />

            <JsField<string>
              name="js_missing"
              label="JsField (omitted renderer fallback)"
              value=""
              onChange={() => {}}
              disabled
            />
          </Grid>
        </Section>

        {/* 27. LivewireField — FORM-032-001 */}
        <Section
          heading="LivewireField — FORM-032-001"
          description="Documented React translation contract mounting a supplied React component, LoadingSection when lazy=true, or a Callout fallback when unregistered."
          contained
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Toggle
              name="livewire_lazy_toggle"
              label="Lazy skeleton (LoadingSection)"
              checked={livewireLazy}
              onChange={setLivewireLazy}
              inlineLabel
            />
          </div>
          <Grid columns={{ default: 1, lg: 2 }}>
            <LivewireField<string>
              name="embedded_note"
              label="LivewireField (mounted React component)"
              componentName="app.forms.note-widget"
              component={MountedNoteWidget}
              data={{ badge: 'Client translation' }}
              value={livewireVal}
              onChange={setLivewireVal}
              lazy={livewireLazy}
              required
              helperText={`Value: "${livewireVal}"`}
            />
            <div className="grid gap-6">
              <LivewireField<string>
                name="livewire_unregistered"
                label="LivewireField (unregistered fallback)"
                componentName="app.legacy.unmapped-widget"
                value=""
                onChange={() => {}}
                error="Register a React translation component to render."
              />
              <LivewireField<string>
                name="livewire_disabled"
                label="Disabled LivewireField"
                component={MountedNoteWidget}
                value="Locked widget state"
                onChange={() => {}}
                disabled
              />
            </div>
          </Grid>
        </Section>
      </main>
    </div>
  );
}


