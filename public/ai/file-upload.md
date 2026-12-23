# FileUpload (Forms)

Filament bundles FilePond (package.json: "filepond": "^4.32.7") plus the file-validate-size, file-validate-type, image-crop, image-edit, image-exif-orientation, image-preview, image-resize and image-transform

- Docs: /docs/components/file-upload
- Markdown: /ai/file-upload.md
- Source: src/components/forms/FileUpload.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add file-upload
```

```tsx
import { FileUpload } from 'filament-ui-react/components/forms/file-upload';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Upload adapter: upload={{ url: '/api/uploads', fieldName: 'image', headers, data, mapResponse, deleteUrl: '/api/uploads/{id}' }} POSTs multipart FormData with real progress; or upload={async ({file, onProgress, signal}) => ({ id, path, url })}. Persist item.path. onDelete/onUploadError hooks. Without upload: local simulation, send files with the form. useUpload() wraps state+transport.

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
| value | `UploadedFileItem \| UploadedFileItem[] \| null` | — |
| onChange | `(value: UploadedFileItem \| UploadedFileItem[] \| null) => void` | — |
| defaultValue | `UploadedFileItem \| UploadedFileItem[] \| null` | — |
| multiple | `boolean` | false |
| accept | `readonly string[]` | — |
| maxSizeKb | `number` | — |
| minSizeKb | `number` | — |
| maxFiles | `number` | — |
| minFiles | `number` | — |
| appendFiles | `boolean` | false |
| maxParallelUploads | `number` | — |
| imageEditor | `boolean` | false |
| circleCropper | `boolean` | false |
| imageEditorAspectRatioOptions | `readonly (string \| null)[]` | — |
| imageEditorViewportWidth | `number` | — |
| imageEditorViewportHeight | `number` | — |
| imageAspectRatio | `string` | — |
| automaticallyCropImagesToAspectRatio | `boolean` | false |
| automaticallyResizeImagesToWidth | `number` | — |
| automaticallyResizeImagesToHeight | `number` | — |
| automaticallyResizeImagesMode | `ImageResizeMode` | — |
| automaticallyUpscaleImagesWhenResizing | `boolean` | false |
| image | `boolean` | false |
| avatar | `boolean` | false |
| panelLayout | `FileUploadPanelLayout` | — |
| alignment | `FileUploadAlignment` | 'start' |
| deletable | `boolean` | true |
| reorderable | `boolean` | false |
| previewable | `boolean` | true |
| openable | `boolean` | false |
| downloadable | `boolean` | false |
| pasteable | `boolean` | false |
| idleLabel | `string` | — |
| imagePreviewHeight | `number` | — |
| itemPanelAspectRatio | `string` | — |
| panelAspectRatio | `string` | — |
| upload | `FileUploadAdapter` | — |
| onUpload | `FileUploadHandler` | — |
| onDelete | `FileDeleteHandler<UploadedFileItem>` | — |
| onUploadError | `(error: Error, file: File \| UploadedFileItem) => void` | — |
