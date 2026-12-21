/**
 * Phase 6 — form schema renderer + validation for Demo descriptors.
 *
 * Composes the Phase 3 forms/schemas components only. Field kinds map
 * 1:1 to documented Filament field components (FIELD_OVERVIEW);
 * validation mirrors each resource spec's documented rules
 * (required/unique/maxLength/min/max/regex/email/url).
 */

import type { ReactNode } from 'react';
import {
  Builder,
  Checkbox,
  CheckboxList,
  CodeEditor,
  ColorPicker,
  DatePicker,
  DateTimePicker,
  FileUpload,
  Hidden,
  KeyValue,
  MarkdownEditor,
  Placeholder,
  Radio,
  Repeater,
  RichEditor,
  Select,
  Slider,
  TagsInput,
  Textarea,
  TextInput,
  TimePicker,
  Toggle,
  ToggleButtons,
  type UploadedFileItem,
} from '../components/forms';
import { Section } from '../components/schemas/Section';
import { Tabs } from '../components/schemas/Tabs';
import type { CollectionName } from '../state/types';
import type {
  DemoCtx,
  FieldDef,
  FieldOptionDef,
  FormSchemaDef,
  FormSectionDef,
} from './types';

export type FormData = Record<string, unknown>;
export type FormErrors = Record<string, string>;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function optionsFor(field: FieldDef, ctx: DemoCtx): FieldOptionDef[] {
  if (field.relation) {
    const labelField = field.relation.labelField ?? 'name';
    return ctx
      .all(field.relation.collection)
      .map((r) => ({ value: r.id, label: String(r[labelField] ?? r.id) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }
  if (typeof field.options === 'function') return field.options(ctx);
  return field.options ?? [];
}

function defaultFor(field: FieldDef): unknown {
  if (field.defaultValue !== undefined) return field.defaultValue;
  switch (field.kind) {
    case 'checkbox':
    case 'toggle':
      return false;
    case 'multiselect':
    case 'checkbox-list':
    case 'tags':
    case 'repeater':
    case 'builder':
      return [];
    case 'key-value':
      return {};
    case 'file':
      return field.multiple || (field.maxFiles ?? 1) > 1 ? [] : null;
    default:
      return null;
  }
}

/** Display name for an existing file URL (picsum seed URLs end in
 *  /80/80, so use the seed segment instead of the size). */
function fileDisplayName(url: string, fallback: string): string {
  const seed = url.match(/picsum\.photos\/seed\/([^/]+)\//);
  if (seed) return `${seed[1]}.jpg`;
  return url.split('/').pop() || fallback;
}

export function initialData(
  schema: FormSchemaDef,
  record?: Record<string, unknown> | null,
): FormData {
  const data: FormData = {};
  for (const section of schema.sections) {
    for (const field of section.fields) {
      const fromRecord = record?.[field.name];
      data[field.name] =
        fromRecord !== undefined && fromRecord !== null
          ? fromRecord
          : record && fromRecord === null
            ? defaultFor(field) === false
              ? false
              : null
            : defaultFor(field);
      if (field.kind === 'file' && Array.isArray(fromRecord)) {
        data[field.name] = (fromRecord as string[]).map((url, i) => ({
          id: `existing-${i}`,
          name: fileDisplayName(url, `image-${i + 1}`),
          size: 0,
          type: 'image/jpeg',
          url,
        })) as UploadedFileItem[];
      }
      if (field.kind === 'file' && typeof fromRecord === 'string' && fromRecord) {
        data[field.name] = {
          id: 'existing-0',
          name: fileDisplayName(fromRecord, 'file'),
          size: 0,
          type: 'image/jpeg',
          url: fromRecord,
        } as UploadedFileItem;
      }
    }
  }
  return data;
}

export function allFields(schema: FormSchemaDef): FieldDef[] {
  return schema.sections.flatMap((s) => s.fields);
}

function isEmpty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function validateFields(
  fields: FieldDef[],
  data: FormData,
  ctx: DemoCtx,
  opts: {
    collection?: CollectionName;
    recordId?: string;
    operation: 'create' | 'edit';
  },
): FormErrors {
  const errors: FormErrors = {};
  for (const field of fields) {
    if (field.visibleWhen && !field.visibleWhen(data, opts.operation)) continue;
    const value = data[field.name];
    const label = field.label ?? field.name;
    if (field.required && isEmpty(value)) {
      errors[field.name] = `The ${label.toLowerCase()} field is required.`;
      continue;
    }
    if (isEmpty(value)) continue;
    const str = typeof value === 'string' ? value : null;
    if (str !== null && field.maxLength && str.length > field.maxLength) {
      errors[field.name] = `The ${label.toLowerCase()} must not exceed ${field.maxLength} characters.`;
      continue;
    }
    if (str !== null && field.minLength && str.length < field.minLength) {
      errors[field.name] = `The ${label.toLowerCase()} must be at least ${field.minLength} characters.`;
      continue;
    }
    if (field.email && str !== null && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
      errors[field.name] = `The ${label.toLowerCase()} must be a valid email address.`;
      continue;
    }
    if (field.url && str !== null) {
      try {
        new URL(str);
      } catch {
        errors[field.name] = `The ${label.toLowerCase()} must be a valid URL.`;
        continue;
      }
    }
    if (field.pattern && str !== null && !field.pattern.test(str)) {
      errors[field.name] =
        field.patternMessage ?? `The ${label.toLowerCase()} format is invalid.`;
      continue;
    }
    if (field.kind === 'number' || field.minValue !== undefined || field.maxValue !== undefined) {
      const num = typeof value === 'number' ? value : Number(value);
      if (Number.isNaN(num)) {
        errors[field.name] = `The ${label.toLowerCase()} must be a number.`;
        continue;
      }
      if (field.integer && !Number.isInteger(num)) {
        errors[field.name] = `The ${label.toLowerCase()} must be an integer.`;
        continue;
      }
      if (field.minValue !== undefined && num < field.minValue) {
        errors[field.name] = `The ${label.toLowerCase()} must be at least ${field.minValue}.`;
        continue;
      }
      if (field.maxValue !== undefined && num > field.maxValue) {
        errors[field.name] = `The ${label.toLowerCase()} must not exceed ${field.maxValue}.`;
        continue;
      }
    }
    if (field.unique && opts.collection) {
      const clash = ctx
        .all(opts.collection, true)
        .some((r) => r.id !== opts.recordId && String(r[field.name]) === String(value));
      if (clash) {
        errors[field.name] = `The ${label.toLowerCase()} has already been taken.`;
        continue;
      }
    }
    if (field.minItems !== undefined && Array.isArray(value) && value.length < field.minItems) {
      errors[field.name] = `The ${label.toLowerCase()} must have at least ${field.minItems} item(s).`;
      continue;
    }
    if (field.maxItems !== undefined && Array.isArray(value) && value.length > field.maxItems) {
      errors[field.name] = `The ${label.toLowerCase()} must not have more than ${field.maxItems} item(s).`;
      continue;
    }
    if (field.kind === 'repeater' && field.itemFields && Array.isArray(value)) {
      for (const item of value as FormData[]) {
        const itemErrors = validateFields(field.itemFields, item, ctx, opts);
        const first = Object.values(itemErrors)[0];
        if (first) {
          errors[field.name] = first;
          break;
        }
      }
      if (errors[field.name]) continue;
    }
    if (field.validate) {
      const message = field.validate(value, data, ctx);
      if (message) errors[field.name] = message;
    }
  }
  return errors;
}

/** Coerce form data into record-shaped values for the store. */
export function coerceData(fields: FieldDef[], data: FormData): FormData {
  const out: FormData = {};
  for (const field of fields) {
    if (field.kind === 'placeholder') continue;
    let value = data[field.name];
    if (field.kind === 'number' || field.integer) {
      value = isEmpty(value) ? null : Number(value);
    } else if (field.kind === 'file') {
      if (Array.isArray(value)) {
        value = (value as UploadedFileItem[]).map((f) => f.url ?? f.name);
      } else if (value && typeof value === 'object') {
        const item = value as UploadedFileItem;
        value = item.url ?? item.name;
      } else {
        value = null;
      }
    } else if (
      (field.kind === 'select' || field.kind === 'radio' || field.kind === 'toggle-buttons') &&
      value === ''
    ) {
      value = null;
    }
    out[field.name] = value === undefined ? null : value;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

interface FieldRenderProps {
  field: FieldDef;
  data: FormData;
  errors: FormErrors;
  ctx: DemoCtx;
  operation: 'create' | 'edit';
  onChange: (patch: FormData) => void;
}

function FieldRenderer({ field, data, errors, ctx, operation, onChange }: FieldRenderProps) {
  if (field.visibleWhen && !field.visibleWhen(data, operation)) return null;
  const value = data[field.name];
  const set = (next: unknown) => {
    const patch: FormData = { [field.name]: next };
    if (field.onChangeDerive) {
      const derived = field.onChangeDerive(next, { ...data, ...patch }, operation);
      if (derived) Object.assign(patch, derived);
    }
    onChange(patch);
  };
  const base = {
    name: field.name,
    label: field.label,
    hiddenLabel: field.hiddenLabel,
    required: field.required,
    disabled: field.disabled,
    helperText: field.helperText,
    placeholder: field.placeholder,
    error: errors[field.name],
  };
  const options = optionsFor(field, ctx);

  switch (field.kind) {
    case 'hidden':
      return (
        <Hidden
          name={field.name}
          value={value as string | number | boolean | null | undefined}
        />
      );
    case 'placeholder':
      return (
        <Placeholder
          name={field.name}
          label={field.label}
          hiddenLabel={field.hiddenLabel}
          helperText={field.helperText}
          content={field.content ? field.content(data, ctx) : String(value ?? '—')}
        />
      );
    case 'textarea':
      return (
        <Textarea
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
          rows={field.rows}
        />
      );
    case 'rich':
      return (
        <RichEditor
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
        />
      );
    case 'markdown':
      return (
        <MarkdownEditor
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
        />
      );
    case 'code':
      return (
        <CodeEditor
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
        />
      );
    case 'select':
    case 'multiselect':
      return (
        <Select
          {...base}
          value={
            field.multiple || field.kind === 'multiselect'
              ? ((value as string[] | null) ?? [])
              : ((value as string | null) ?? null)
          }
          onChange={(v) => set(v)}
          options={options}
          multiple={field.multiple || field.kind === 'multiselect'}
          searchable={field.searchable}
        />
      );
    case 'checkbox':
      return (
        <Checkbox {...base} checked={Boolean(value)} onChange={(v) => set(v)} />
      );
    case 'toggle':
      return <Toggle {...base} checked={Boolean(value)} onChange={(v) => set(v)} />;
    case 'checkbox-list':
      return (
        <CheckboxList
          {...base}
          value={(value as string[] | null) ?? []}
          onChange={(v) => set(v)}
          options={options}
        />
      );
    case 'radio':
      return (
        <Radio
          {...base}
          value={(value as string | boolean | null) ?? null}
          onChange={(v) => set(v)}
          options={options.length ? options : undefined}
          boolean={options.length === 0}
        />
      );
    case 'toggle-buttons':
      return (
        <ToggleButtons
          {...base}
          value={(value as string | boolean | null) ?? null}
          onChange={(v) => set(v)}
          options={options.length ? options : undefined}
          boolean={options.length === 0}
          trueLabel={field.booleanOptions?.trueLabel}
          falseLabel={field.booleanOptions?.falseLabel}
          inline={field.inline}
        />
      );
    case 'date':
      return (
        <DatePicker
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
          displayFormat="m/d/Y"
          prefixIcon={field.prefixIcon ?? 'o-calendar'}
        />
      );
    case 'datetime':
      return (
        <DateTimePicker
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
          displayFormat="m/d/Y H:i"
          prefixIcon={field.prefixIcon ?? 'o-calendar'}
        />
      );
    case 'time':
      return (
        <TimePicker
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
        />
      );
    case 'color':
      return (
        <ColorPicker
          {...base}
          value={(value as string | null) ?? null}
          onChange={(v) => set(v)}
        />
      );
    case 'tags':
      return (
        <TagsInput
          {...base}
          value={(value as string[] | null) ?? []}
          onChange={(v) => set(v)}
        />
      );
    case 'key-value':
      return (
        <KeyValue
          {...base}
          value={(value as Record<string, string> | null) ?? {}}
          onChange={(v) => set(v)}
        />
      );
    case 'slider':
      return (
        <Slider
          {...base}
          value={typeof value === 'number' ? value : (field.minValue ?? 0)}
          onChange={(v) => set(Array.isArray(v) ? v[0] : v)}
          min={field.minValue ?? 0}
          max={field.maxValue ?? 100}
          step={field.step}
        />
      );
    case 'file':
      return (
        <FileUpload
          {...base}
          value={(value as UploadedFileItem | UploadedFileItem[] | null) ?? null}
          onChange={(v) => set(v)}
          multiple={field.multiple || (field.maxFiles ?? 1) > 1}
          accept={field.accept}
          maxFiles={field.maxFiles}
        />
      );
    case 'repeater': {
      const items = ((value as FormData[] | null) ?? []).map((item, i) => ({
        ...item,
        id: String(item.id ?? `item-${i}`),
      }));
      return (
        <Repeater
          {...base}
          value={items}
          onChange={(v) => set(v)}
          createItem={() => {
            const item: FormData = { id: `item-${Date.now()}-${Math.random()}` };
            for (const sub of field.itemFields ?? []) item[sub.name] = defaultFor(sub);
            return item as { id: string } & FormData;
          }}
          addActionLabel={field.addLabel}
          renderItem={(item, _index, updateItem) => (
            <div className="fi-demo-repeater-item">
              {(field.itemFields ?? []).map((sub) => (
                <FieldRenderer
                  key={sub.name}
                  field={sub}
                  data={item as FormData}
                  errors={{}}
                  ctx={ctx}
                  operation={operation}
                  onChange={(patch) => updateItem(patch)}
                />
              ))}
            </div>
          )}
        />
      );
    }
    case 'builder': {
      const items = ((value as { id: string; type: string; data: FormData }[] | null) ?? []);
      return (
        <Builder
          {...base}
          value={items}
          onChange={(v) => set(v)}
          blocks={(field.blocks ?? []).map((block) => ({
            type: block.type,
            label: block.label,
            icon: block.icon,
            render: (blockData: FormData, updateData: (patch: FormData) => void) => (
              <div className="fi-demo-repeater-item">
                {block.fields.map((sub) => (
                  <FieldRenderer
                    key={sub.name}
                    field={sub}
                    data={blockData}
                    errors={{}}
                    ctx={ctx}
                    operation={operation}
                    onChange={updateData}
                  />
                ))}
              </div>
            ),
          }))}
        />
      );
    }
    default:
      return (
        <TextInput
          {...base}
          type={
            field.kind === 'number'
              ? 'number'
              : field.kind === 'email'
                ? 'email'
                : field.kind === 'password'
                  ? 'password'
                  : field.kind === 'url'
                    ? 'url'
                    : field.kind === 'tel'
                      ? 'tel'
                      : 'text'
          }
          value={(value as string | number | null) ?? null}
          onChange={(v) => set(v)}
          prefix={field.prefix}
          suffix={field.suffix}
          prefixIcon={field.prefixIcon}
          suffixIcon={field.suffixIcon}
          maxLength={field.maxLength}
          min={field.minValue}
          max={field.maxValue}
          step={field.step}
        />
      );
  }
}

function SectionRenderer({
  section,
  data,
  errors,
  ctx,
  operation,
  onChange,
}: {
  section: FormSectionDef;
  data: FormData;
  errors: FormErrors;
  ctx: DemoCtx;
  operation: 'create' | 'edit';
  onChange: (patch: FormData) => void;
}) {
  if (section.visibleWhen && !section.visibleWhen(data, operation)) return null;
  const columns = section.columns ?? 1;
  const body = (
    <div
      className="fi-demo-form-grid"
      style={{ ['--fi-demo-cols' as string]: columns }}
    >
      {section.fields.map((field) => (
        <div
          key={field.name}
          className="fi-demo-form-cell"
          style={
            field.span === 'full'
              ? { gridColumn: '1 / -1' }
              : field.span
                ? { gridColumn: `span ${field.span}` }
                : undefined
          }
        >
          <FieldRenderer
            field={field}
            data={data}
            errors={errors}
            ctx={ctx}
            operation={operation}
            onChange={onChange}
          />
        </div>
      ))}
    </div>
  );
  if (!section.heading && !section.description && !section.icon) {
    return <Section>{body}</Section>;
  }
  return (
    <Section
      heading={section.heading}
      description={section.description}
      icon={section.icon}
      collapsible={section.collapsible}
      collapsed={section.collapsedByDefault}
    >
      {body}
    </Section>
  );
}

export interface FormRendererProps {
  schema: FormSchemaDef;
  data: FormData;
  errors: FormErrors;
  ctx: DemoCtx;
  operation: 'create' | 'edit';
  onChange: (patch: FormData) => void;
}

export function FormRenderer({ schema, data, errors, ctx, operation, onChange }: FormRendererProps) {
  const renderSection = (index: number): ReactNode => {
    const section = schema.sections[index];
    if (!section) return null;
    return (
      <SectionRenderer
        key={index}
        section={section}
        data={data}
        errors={errors}
        ctx={ctx}
        operation={operation}
        onChange={onChange}
      />
    );
  };
  const renderSections = (indexes: number[]): ReactNode => {
    // Rail pattern: 3-column schema mixing span-2 main sections with
    // span-1 rail sections (official product form: main 800 + rail
    // 384, gap 24, top-aligned). Grid auto-placement strands the
    // rail under the main column, so partition into two stacked
    // columns, preserving order within each.
    const spans = indexes.map((i) => schema.sections[i]?.span);
    if (
      (schema.columns ?? 1) === 3 &&
      spans.includes(2) &&
      spans.includes(1) &&
      !spans.includes('full')
    ) {
      const main = indexes.filter((i) => schema.sections[i]?.span !== 1);
      const rail = indexes.filter((i) => schema.sections[i]?.span === 1);
      return (
        <div className="fi-demo-form-rail">
          <div className="fi-demo-form-column">{main.map(renderSection)}</div>
          <div className="fi-demo-form-column">{rail.map(renderSection)}</div>
        </div>
      );
    }
    return (
    <div
      className="fi-demo-form-grid fi-demo-form-outer"
      style={{ ['--fi-demo-cols' as string]: schema.columns ?? 1 }}
    >
      {indexes.map((index) => {
        const section = schema.sections[index];
        if (!section) return null;
        return (
          <div
            key={index}
            className="fi-demo-form-cell"
            style={
              section.span === 'full'
                ? { gridColumn: '1 / -1' }
                : section.span
                  ? { gridColumn: `span ${section.span}` }
                  : undefined
            }
          >
            <SectionRenderer
              section={section}
              data={data}
              errors={errors}
              ctx={ctx}
              operation={operation}
              onChange={onChange}
            />
          </div>
        );
      })}
    </div>
    );
  };

  if (schema.tabs?.length) {
    return (
      <Tabs
        tabs={schema.tabs.map((tab, i) => ({
          id: `tab-${i}`,
          label: tab.label,
          icon: tab.icon,
          content: renderSections(tab.sectionIndexes),
        }))}
      />
    );
  }
  return <>{renderSections(schema.sections.map((_, i) => i))}</>;
}
