# RichEditor (Forms)

Rebuilt to match Filament production (pinned source read as text): getDefaultToolbarButtons: [['bold','italic','underline','strike', 'subscript','superscript','link'],['h2','h3'],['alignStart','alignCenter',

- Docs: /docs/components/rich-editor
- Markdown: /ai/rich-editor.md
- Source: src/components/forms/RichEditor.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add rich-editor
```

```tsx
import { RichEditor } from 'filament-ui-react/components/forms/rich-editor';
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
| autofocus | `boolean` | — |
| placeholder | `string` | — |
| value | `string \| RichEditorDocument \| null` | — |
| onChange | `(value: string \| RichEditorDocument) => void` | — |
| defaultValue | `string \| RichEditorDocument \| null` | — |
| json | `boolean` | false |
| mentions | `readonly RichEditorMentionProvider[]` | — |
| plugins | `readonly RichEditorPlugin[]` | — |
| toolbarButtons | `readonly (readonly RichEditorToolbarItem[])[]` | — |
| floatingToolbars | `Readonly<Record<string, readonly RichEditorToolbarItem[]>> \| false` | — |
| mergeTags | `readonly string[] \| Readonly<Record<string, string>>` | — |
| customBlocks | `readonly RichEditorCustomBlockDef[]` | — |
| activePanel | `'customBlocks' \| 'mergeTags' \| null` | null |
| customBlocksGrid | `boolean` | false |
| searchableCustomBlocks | `boolean` | false |
| stickyToolbar | `boolean` | false |
| stickyPanels | `boolean` | false |
| stickyOffset | `string` | — |
| textColors | `Readonly<Record<string, string \| RichEditorTextColor>>` | — |
| customTextColors | `boolean` | false |
| resizableImages | `boolean` | false |
| onUploadAttachment | `(file: File) => Promise<string>` | — |
| fileAttachmentsAcceptedFileTypes | `readonly string[]` | ['image/png', 'image/jpeg', 'image/gif', 'image/webp'] |
| fileAttachmentsMaxSize | `number` | 12288 |
| linkProtocols | `readonly string[]` | ['http', 'https', 'ftp', 'ftps', 'mailto', 'tel', 'callto', 'sms', 'cid', 'xmpp'] |
| loading | `boolean` | false |
| minHeight | `string \| null` | '10rem' |
| maxHeight | `string \| null` | — |
