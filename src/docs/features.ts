/**
 * Feature matrix derivation: every prop of a component, classified
 * into a feature group, with its variant values, kind and whether
 * the live examples on the page exercise it.
 *
 * Generated from the real props metadata (component-meta.ts, itself
 * extracted from the TypeScript source) — never hand-maintained per
 * component, so the matrix cannot drift from the API. The one
 * exception is the FileUpload resumable-streaming contract rows:
 * those document the coordinated API (`resumable`, `chunkSize`,
 * pause/resume/cancel/retry, persisted upload key, endpoint
 * init/chunk/status/complete/abort) and are de-duplicated against
 * extracted props once they land in the source metadata.
 */

import type { ComponentDoc } from './components-data';
import type { ComponentMeta, DocProp } from './component-meta';

export type FeatureKind =
  | 'variant'
  | 'toggle'
  | 'callback'
  | 'content'
  | 'value'
  | 'config'
  | 'contract';

export interface FeatureRow {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  kind: FeatureKind;
  /** Enumerated values for variant props (union literals / named enums). */
  variants: string[];
  /** True when a live example on the page uses this prop. */
  inExamples: boolean;
}

export interface FeatureGroup {
  id: string;
  label: string;
  description: string;
  rows: FeatureRow[];
}

export interface FeatureSummary {
  total: number;
  required: number;
  variants: number;
  variantValues: number;
  toggles: number;
  callbacks: number;
  inExamples: number;
}

/** Named enum types whose values are not literals in the prop type. */
const NAMED_VARIANTS: Record<string, string[]> = {
  FilamentColor: ['primary', 'success', 'warning', 'danger', 'info', 'gray'],
  FilamentIconSize: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
  HeroiconStyle: ['outlined', 'solid'],
  ChartType: [
    'line', 'bar', 'pie', 'doughnut', 'polarArea', 'radar', 'scatter',
    'bubble',
  ],
  NotificationStatus: ['success', 'warning', 'danger', 'info', 'gray'],
  NotificationAlignment: ['left', 'center', 'right', 'start', 'end'],
  NotificationVerticalAlignment: ['start', 'center', 'end'],
  EntryAlignment: ['start', 'center', 'end', 'justify'],
  SchemaAlignment: ['start', 'left', 'center', 'right', 'end'],
  TextSize: ['xs', 'sm', 'md', 'lg'],
  TextFontFamily: ['sans', 'serif', 'mono'],
  DropdownPlacement: [
    'top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end',
  ],
  FloatingPlacement: [
    'bottom-start', 'bottom-end', 'bottom', 'top-start', 'top-end', 'top',
  ],
};

/** Variant values of a prop: union string literals or a named enum. */
export function variantValues(prop: DocProp): string[] {
  const literals = [...prop.type.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  if (literals.length >= 2) return [...new Set(literals)];
  for (const [typeName, values] of Object.entries(NAMED_VARIANTS)) {
    if (new RegExp(`\\b${typeName}\\b`).test(prop.type)) return values;
  }
  return [];
}

export function featureKind(prop: DocProp): FeatureKind {
  if (variantValues(prop).length >= 2) return 'variant';
  if (prop.type.trim() === 'boolean') return 'toggle';
  if (/=>/.test(prop.type) || /^on[A-Z]/.test(prop.name)) return 'callback';
  if (/ReactNode/.test(prop.type)) return 'content';
  if (
    /^(value|checked|open|state|selectedIds|activeStep|activeTabId|activeId|page|records|items|options|data|stats|user|current|tenants|record|parent)$/.test(
      prop.name,
    )
  ) {
    return 'value';
  }
  return 'config';
}

interface GroupRule {
  id: string;
  label: string;
  description: string;
  test: (prop: DocProp, doc: ComponentDoc) => boolean;
}

const nameIn = (names: string[]) => (prop: DocProp) =>
  names.includes(prop.name);
const nameMatches = (pattern: RegExp) => (prop: DocProp) =>
  pattern.test(prop.name);

/**
 * Classification rules, first match wins. Ordered from the most
 * specific feature areas to the generic buckets, so e.g. `onSearch`
 * lands in Filtering & search rather than generic callbacks, and
 * FileUpload's `reorderable` lands in Upload & files.
 */
const GROUP_RULES: GroupRule[] = [
  {
    id: 'upload',
    label: 'Upload & files',
    description:
      'File selection, validation, previews, image editing and the upload transport (endpoint, handler, resumable streaming).',
    test: (prop, doc) =>
      doc.slug === 'file-upload'
        ? /^(upload|onUpload|onDelete|onUploadError|accept|maxSizeKb|minSizeKb|maxFiles|minFiles|appendFiles|maxParallelUploads|image|avatar|imageEditor|circleCropper|imageEditorAspectRatioOptions|imageEditorViewportWidth|imageEditorViewportHeight|imageAspectRatio|automaticallyCropImagesToAspectRatio|automaticallyResizeImagesToWidth|automaticallyResizeImagesToHeight|automaticallyResizeImagesMode|automaticallyUpscaleImagesWhenResizing|panelLayout|alignment|deletable|reorderable|previewable|openable|downloadable|pasteable|idleLabel|imagePreviewHeight|itemPanelAspectRatio|panelAspectRatio|resumable|onResumableProgress|onResumableStatusChange)$/.test(
            prop.name,
          )
        : /^(upload|onUpload|onUploadAttachment|fileAttachmentsAcceptedFileTypes|fileAttachmentsMaxSize)$/.test(
            prop.name,
          ),
  },
  {
    id: 'filtering',
    label: 'Filtering, search & sorting',
    description:
      'Search inputs, filters, sorting, grouping and pagination — client-side or driven by your backend query.',
    test: nameMatches(
      /search|filter|sort|group|paginat|perPage|query|debounce/i,
    ),
  },
  {
    id: 'backend',
    label: 'Data & backend',
    description:
      'Feeding data in from an API and sending it back: data sources, endpoints, async loaders, polling and submit handlers.',
    test: (prop) =>
      /endpoint|dataSource|loadOptions|optionsEndpoint|poll|submit|request|headers|mapResponse|mapData|mapErrors|fetch|reloadKey|serverSide|serverSummaries|totalRecords|initialQuery/i.test(
        prop.name,
      ) || nameIn(['records', 'options', 'data', 'stats', 'items'])(prop),
  },
  {
    id: 'value-state',
    label: 'Value & state',
    description:
      'Controlled value, default value and the change callbacks that keep your state (or schema state) in sync.',
    test: (prop) =>
      /^(value|checked|open|state|defaultValue|defaultState|selectedIds|activeStep|defaultActiveStep|activeTabId|defaultActiveTabId|activeId|defaultActiveId|page|record|records|user|current|tenants|parent|collapsed|mobileOpen|modalOpen)$/.test(
        prop.name,
      ) || /^on[A-Z].*Change$/.test(prop.name) || prop.name === 'onChange',
  },
  {
    id: 'validation',
    label: 'Validation & feedback',
    description:
      'Required/disabled/read-only states, error and helper text, hints and loading feedback.',
    test: nameMatches(
      /error|required|disabled|readOnly|helperText|hint|loading|isLoading|validation|placeholder|autofocus/i,
    ),
  },
  {
    id: 'appearance',
    label: 'Appearance & variants',
    description:
      'Colors, sizes, alignment, layout variants and iconography — the visual feature surface.',
    test: (prop) =>
      variantValues(prop).length >= 2 ||
      /color|size|variant|alignment|position|placement|layout|icon|outlined|striped|compact|contained|width|height|columns|gap|dense|inline|vertical|className|style|theme|darkMode|font|badge/i.test(
        prop.name,
      ),
  },
  {
    id: 'content',
    label: 'Content & composition',
    description:
      'Labels, headings, slots and child composition — what the component renders around its core.',
    test: (prop) =>
      /ReactNode/.test(prop.type) ||
      /^(label|heading|title|description|subheading|content|children|header|footer|trigger|name|alt|src|href|eyebrow|logo|actions|headerActions|toolbarActions|recordActions|bulkActions)$/.test(
        prop.name,
      ) ||
      /^(above|below|before|after)(Label|Content|ErrorMessage)$/.test(
        prop.name,
      ),
  },
  {
    id: 'interaction',
    label: 'Interaction & events',
    description: 'Callbacks and interaction toggles fired by user actions.',
    test: (prop) =>
      /^on[A-Z]/.test(prop.name) ||
      /clickable|selectable|reorderable|collapsible|clearable|deletable|cloneable|addable|skippable|dismissible|closeButton|keyBindings/i.test(
        prop.name,
      ),
  },
  {
    id: 'layout-visibility',
    label: 'Layout & visibility',
    description:
      'Grid placement, conditional visibility per operation, and identity/state-path wiring inside schemas and panels.',
    test: nameMatches(
      /hidden|visible|column|growable|maxWidth|statePath|^id$|operation|liberated/i,
    ),
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    description: 'ARIA labels, roles and screen-reader text.',
    test: nameMatches(/aria|role|labelSrOnly|labeledFrom/i),
  },
];

const FALLBACK_GROUP = {
  id: 'advanced',
  label: 'Advanced & configuration',
  description:
    'Remaining configuration props — definitions, registries and host integration points.',
};

/**
 * FileUpload resumable-streaming contract rows. Documented here so
 * the feature matrix shows the whole upload feature set; rows whose
 * name already exists in the extracted props are skipped.
 */
const FILE_UPLOAD_CONTRACT_ROWS: Omit<FeatureRow, 'inExamples'>[] = [
  {
    name: 'resumable',
    type: 'boolean | ResumableUploadOptions | ResumableUploadSource',
    required: false,
    default: 'false',
    kind: 'contract',
    variants: [],
  },
  {
    name: 'chunkSize',
    type: 'number (bytes, resumable/endpoint option)',
    required: false,
    default: '5 * 1024 * 1024',
    kind: 'contract',
    variants: [],
  },
  {
    name: 'onResumableProgress',
    type: '(progress: ResumableUploadProgress, file: File) => void',
    required: false,
    kind: 'contract',
    variants: [],
  },
  {
    name: 'onResumableStatusChange',
    type: '(status: ResumableUploadStatus, snapshot, file: File) => void',
    required: false,
    kind: 'contract',
    variants: [],
  },
  {
    name: 'pause / resume / cancel / retry',
    type: 'per-item controls',
    required: false,
    kind: 'contract',
    variants: [],
  },
  {
    name: 'persisted upload key (uploadKey / persist)',
    type: 'localStorage session record',
    required: false,
    kind: 'contract',
    variants: [],
  },
  {
    name: 'endpoint init/chunk/status/complete/abort',
    type: 'chunked endpoint contract (or tus 1.0)',
    required: false,
    kind: 'contract',
    variants: [],
  },
];

/**
 * Build the grouped feature matrix for a component page.
 * `exampleCode` is the concatenated code of the page's live
 * examples; a prop counts as exercised when it appears there.
 */
export function featureMatrix(
  doc: ComponentDoc,
  meta: ComponentMeta | undefined,
  exampleCode = '',
): FeatureGroup[] {
  const props = meta?.props ?? [];
  const groups = new Map<string, FeatureGroup>();
  const ensure = (rule: { id: string; label: string; description: string }) => {
    let group = groups.get(rule.id);
    if (!group) {
      group = {
        id: rule.id,
        label: rule.label,
        description: rule.description,
        rows: [],
      };
      groups.set(rule.id, group);
    }
    return group;
  };

  for (const prop of props) {
    const rule =
      GROUP_RULES.find((candidate) => candidate.test(prop, doc)) ??
      FALLBACK_GROUP;
    ensure(rule).rows.push({
      name: prop.name,
      type: prop.type,
      required: prop.required,
      default: prop.default,
      kind: featureKind(prop),
      variants: variantValues(prop),
      inExamples: new RegExp(`\\b${prop.name}\\b`).test(exampleCode),
    });
  }

  if (doc.slug === 'file-upload') {
    const upload = ensure(GROUP_RULES[0]);
    const existing = new Set(props.map((p) => p.name));
    for (const row of FILE_UPLOAD_CONTRACT_ROWS) {
      if (!existing.has(row.name)) {
        upload.rows.push({ ...row, inExamples: /\bresumable\b/.test(exampleCode) });
      }
    }
  }

  const order = [...GROUP_RULES.map((r) => r.id), FALLBACK_GROUP.id];
  return order
    .map((id) => groups.get(id))
    .filter((group): group is FeatureGroup => Boolean(group?.rows.length));
}

export function featureSummary(groups: FeatureGroup[]): FeatureSummary {
  const rows = groups.flatMap((g) => g.rows);
  return {
    total: rows.length,
    required: rows.filter((r) => r.required).length,
    variants: rows.filter((r) => r.variants.length >= 2).length,
    variantValues: rows.reduce((sum, r) => sum + r.variants.length, 0),
    toggles: rows.filter((r) => r.kind === 'toggle').length,
    callbacks: rows.filter((r) => r.kind === 'callback').length,
    inExamples: rows.filter((r) => r.inExamples).length,
  };
}
