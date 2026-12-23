# MarkdownEditor (Forms)

Rebuilt to match Filament production (pinned source read as text): getDefaultToolbarButtons: [['bold','italic','strike','link'],['heading'], ['blockquote','codeBlock','bulletList','orderedList'],['table','attachFiles'],

- Docs: /docs/components/markdown-editor
- Markdown: /ai/markdown-editor.md
- Source: src/components/forms/MarkdownEditor.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add markdown-editor
```

```tsx
import { MarkdownEditor } from 'filament-ui-react/components/forms/markdown-editor';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | '' |
| hidden | `SchemaVisibilityProp` | — |
| visible | `SchemaVisibilityProp` | — |
| hiddenOn | `SchemaOperation \| SchemaOperation[]` | — |
| visibleOn | `SchemaOperation \| SchemaOperation[]` | — |
| disabledOn | `SchemaOperation \| SchemaOperation[]` | — |
| columnSpan | `ColumnSpan` | — |
| columnSpanFull | `boolean` | — |
| columnStart | `ColumnStart` | — |
| columnOrder | `ColumnOrder` | — |
| maxWidth | `SchemaWidth` | — |
| growable | `boolean` | — |
| liberatedFromContainerGrid | `boolean` | — |
| statePath | `string` | — |
| hint | `ReactNode` | — |
| hintIcon | `IconName` | — |
| hintIconTooltip | `string` | — |
| hintColor | `FilamentColor` | — |
| hintActions | `ReactNode` | — |
| aboveLabel | `ReactNode` | — |
| belowLabel | `ReactNode` | — |
| beforeLabel | `ReactNode` | — |
| afterLabel | `ReactNode` | — |
| aboveContent | `ReactNode` | — |
| belowContent | `ReactNode` | — |
| beforeContent | `ReactNode` | — |
| afterContent | `ReactNode` | — |
| aboveErrorMessage | `ReactNode` | — |
| belowErrorMessage | `ReactNode` | — |
| name * | `string` | — |
| label | `ReactNode` | — |
| hiddenLabel | `boolean` | — |
| disableLabel | `boolean` | — |
| inlineLabel | `boolean` | — |
| helperText | `ReactNode` | — |
| required | `boolean` | false |
| markAsRequired | `boolean` | — |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| readOnly | `boolean` | false |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | false |
| placeholder | `string` | — |
| value | `string \| null` | — |
| onChange | `(value: string) => void` | — |
| defaultValue | `string \| null` | — |
| toolbarButtons | `readonly (readonly MarkdownToolbarButton[])[]` | DEFAULT_TOOLBAR |
| disableToolbarButtons | `readonly MarkdownToolbarButton[]` | — |
| enableToolbarButtons | `readonly MarkdownToolbarButton[]` | — |
| onUploadAttachment | `(file: File) => Promise<string>` | — |
| fileAttachmentsAcceptedFileTypes | `readonly string[]` | — |
| fileAttachmentsMaxSize | `number` | 12288 |
| minHeight | `string \| null` | '10rem' |
| maxHeight | `string \| null` | — |
| maxLength | `number` | — |
| renderingConfig | `{ singleLineBreaks?: boolean; codeSyntaxHighlighting?: boolean; sanitizerFunction?: (html: string) => string` | — |
| markedOptions | `Record<string, unknown>` | — |
| previewRender | `(plainText: string) => string` | — |
| onSetup | `(editor: unknown) => void \| (() => void)` | — |
