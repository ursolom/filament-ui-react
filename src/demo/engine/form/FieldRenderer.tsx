/** Renders one descriptor field kind via the Phase 3 forms components. */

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
} from '../../../components/forms';
import {
  type DemoCtx,
  type FieldDef,
} from '../../types';
import {
  type FormData,
  type FormErrors,
  defaultFor,
  optionsFor,
} from './form-data';

export interface FieldRenderProps {
  field: FieldDef;
  data: FormData;
  errors: FormErrors;
  ctx: DemoCtx;
  operation: 'create' | 'edit';
  onChange: (patch: FormData) => void;
}

export function FieldRenderer({ field, data, errors, ctx, operation, onChange }: FieldRenderProps) {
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
