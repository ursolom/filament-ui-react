/**
 * CodeEditor public types — isolated from the CodeMirror 6
 * implementation (see file-upload-types.ts for the rationale):
 * importing these types, or the lazy wrapper, must never pull
 * @codemirror/* into a consumer's initial bundle.
 */
import type { BaseFieldProps } from './types';

/** Filament CodeEditor\Enums\Language values (pinned 5a081a5). */
export type CodeEditorLanguage =
  | 'cpp'
  | 'css'
  | 'go'
  | 'html'
  | 'java'
  | 'javascript'
  | 'json'
  | 'markdown'
  | 'php'
  | 'python'
  | 'sql'
  | 'xml'
  | 'yaml';

/**
 * Colour theme. `auto` (default) matches upstream: the one-dark
 * theme applies while `<html>` carries the `dark` class, and
 * reconfigures live when that class toggles. `light` / `dark`
 * pin the theme regardless of the page.
 */
export type CodeEditorTheme = 'auto' | 'light' | 'dark';

export interface CodeEditorProps extends BaseFieldProps {
  /** Controlled source code string */
  value?: string | null;
  /** Change callback */
  onChange?: (value: string) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string | null;
  /** Language for syntax highlighting (upstream Language enum) */
  language?: CodeEditorLanguage;
  /** Wrap long lines (upstream CanWrap, default false) */
  wrap?: boolean;
  /** Theme selection (default 'auto', upstream dark-class behaviour) */
  theme?: CodeEditorTheme;
  /**
   * Show the line-number gutter (default true, as upstream
   * basicSetup always renders it; false is a React-side opt-out).
   */
  lineNumbers?: boolean;
  /** Spaces per indent level / tab width (default 2, CM6 indent unit) */
  tabSize?: number;
}
