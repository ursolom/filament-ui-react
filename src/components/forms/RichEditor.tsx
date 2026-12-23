/**
 * RichEditor — FORM-014-001
 *
 * Rebuilt to match Filament production (pinned source read as text):
 * - packages/forms/src/Components/RichEditor.php
 *   getDefaultToolbarButtons(): [['bold','italic','underline','strike',
 *   'subscript','superscript','link'],['h2','h3'],['alignStart','alignCenter',
 *   'alignEnd'],['blockquote','codeBlock','bulletList','orderedList'],
 *   ['table','attachFiles', customBlocks?, mergeTags?],['undo','redo']].
 *   Full tool registry from setUp() is implemented (see RichEditorToolbarButton):
 *   h1/h4/h5/h6, paragraph, code, textColor, highlight, small, lead,
 *   horizontalRule, details, grid + grid column tools, table + all table
 *   edit tools, alignJustify, clearFormatting, customBlocks, mergeTags.
 *   There is NO task-list tool in Filament's registry.
 *   getDefaultFloatingToolbars(): grid + table toolbars shown inside those
 *   nodes. Link/textColor/attachFiles/grid open action modals
 *   (Actions/{Link,TextColor,AttachFiles,Grid}Action.php). Merge tags and
 *   custom blocks open side panels (fi-fo-rich-editor-panels), not dropdowns.
 *   stickyToolbar/stickyPanels/stickyOffset, activePanel, customBlocksGrid,
 *   searchableCustomBlocks, textColors (Tailwind palette, 600 light / 400
 *   dark), customTextColors, resizableImages, linkProtocols defaults.
 * - packages/forms/resources/js/components/rich-editor/extensions.js
 *   TipTap extensions: Blockquote, Bold, BulletList, Code, CodeBlock, Details,
 *   Document, Dropcursor, Gapcursor, HardBreak, Heading, Highlight,
 *   HorizontalRule, Italic, Image (inline, resize), Lead, Link (autolink,
 *   openOnClick:false), ListItem, OrderedList, Paragraph, Placeholder
 *   (showOnlyWhenEditable:false), Small, Strike, Subscript, Superscript,
 *   TableKit (resizable), Text, TextAlign (heading/paragraph,
 *   start/center/end/justify/left/right, default start), Underline, UndoRedo,
 *   plus Filament-custom TextColor (span.color[data-color] with
 *   --color/--dark-color), Grid/GridColumn (div.grid-layout[data-cols]
 *   [data-from-breakpoint] > div.grid-layout-col[data-col-span]), MergeTag
 *   (span[data-type=mergeTag][data-id]), CustomBlock (div[data-type=customBlock]).
 * - packages/forms/resources/css/components/rich-editor.css
 *   Toolbar relative flex flex-wrap gap-x-3 gap-y-1 border-b gray-200
 *   px-2.5 py-2 (sticky only with stickyToolbar, z-5 rounded-t-lg); groups
 *   flex gap-x-1; tool h-8 min-w-8 rounded-lg text-sm font-semibold gray-700,
 *   hover/focus bg-gray-50, active primary-600 on bg-gray-50, disabled
 *   pointer-events-none opacity-70; floating toolbar absolute z-5 rounded-lg
 *   border gray-300 p-1 shadow; dropdown panel z-30 rounded-lg border
 *   gray-300 p-1 shadow-lg, textual menu min-w-32; content px-5 py-3
 *   min-h-12; panels border-b bg-gray-50, side panel max-w-3xs at @2xl.
 * - Upstream libs (root package.json): @tiptap/* ^3.31.4.
 *   Installed pinned: @tiptap/react + core + extensions + every
 *   @tiptap/extension-* above at 3.31.4.
 *
 * Cursor contract: enabled tools/panel buttons cursor-pointer, merge-tag and
 * custom-block panel buttons cursor-move (draggable, per source CSS),
 * disabled/loading toolbar pointer-events-none cursor-wait opacity-50.
 * Icons via @heroicons/react only (Filament fi-o-* custom glyphs mapped to
 * closest Heroicons; h1–h6/sub/superscript rendered as text glyphs like the
 * source icons). Tokens only.
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import { Mark, Node as TipTapNode, mergeAttributes } from '@tiptap/core';
import Blockquote from '@tiptap/extension-blockquote';
import Bold from '@tiptap/extension-bold';
import Code from '@tiptap/extension-code';
import CodeBlock from '@tiptap/extension-code-block';
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details';
import Document from '@tiptap/extension-document';
import HardBreak from '@tiptap/extension-hard-break';
import Heading from '@tiptap/extension-heading';
import Highlight from '@tiptap/extension-highlight';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import Image from '@tiptap/extension-image';
import Italic from '@tiptap/extension-italic';
import Link from '@tiptap/extension-link';
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list';
import Paragraph from '@tiptap/extension-paragraph';
import Placeholder from '@tiptap/extension-placeholder';
import Strike from '@tiptap/extension-strike';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TableKit } from '@tiptap/extension-table';
import Text from '@tiptap/extension-text';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { Dropcursor, Gapcursor, UndoRedo } from '@tiptap/extensions';
import { FloatingPortal } from '../primitives/FloatingPortal';
import { Icon, type IconName } from '../primitives/Icon';
import { Modal } from '../primitives/Modal';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, useFieldErrors } from './types';
import type {
  RichEditorCustomBlockDef,
  RichEditorDocument,
  RichEditorMentionItem,
  RichEditorProps,
  RichEditorTextColor,
  RichEditorToolbarButton,
  RichEditorToolbarItem,
} from './rich-editor-types';
/* <generated-icons> Hard-coded glyphs for this module only;
 * regenerated by scripts/generate-icon-registry.mjs. */
import {
  ArrowPathIcon as OutlineArrowPathIcon,
  ArrowUturnLeftIcon as OutlineArrowUturnLeftIcon,
  ArrowUturnRightIcon as OutlineArrowUturnRightIcon,
  BoldIcon as OutlineBoldIcon,
  ChatBubbleBottomCenterTextIcon as OutlineChatBubbleBottomCenterTextIcon,
  ChevronDownIcon as OutlineChevronDownIcon,
  CodeBracketIcon as OutlineCodeBracketIcon,
  CodeBracketSquareIcon as OutlineCodeBracketSquareIcon,
  ItalicIcon as OutlineItalicIcon,
  LinkIcon as OutlineLinkIcon,
  ListBulletIcon as OutlineListBulletIcon,
  MagnifyingGlassIcon as OutlineMagnifyingGlassIcon,
  MinusIcon as OutlineMinusIcon,
  NoSymbolIcon as OutlineNoSymbolIcon,
  NumberedListIcon as OutlineNumberedListIcon,
  PaintBrushIcon as OutlinePaintBrushIcon,
  PaperClipIcon as OutlinePaperClipIcon,
  RectangleGroupIcon as OutlineRectangleGroupIcon,
  RectangleStackIcon as OutlineRectangleStackIcon,
  Squares2X2Icon as OutlineSquares2X2Icon,
  SquaresPlusIcon as OutlineSquaresPlusIcon,
  StrikethroughIcon as OutlineStrikethroughIcon,
  SwatchIcon as OutlineSwatchIcon,
  TableCellsIcon as OutlineTableCellsIcon,
  TrashIcon as OutlineTrashIcon,
  UnderlineIcon as OutlineUnderlineIcon,
  VariableIcon as OutlineVariableIcon,
  WindowIcon as OutlineWindowIcon,
  XMarkIcon as OutlineXMarkIcon,
} from '@heroicons/react/24/outline';
import { registerIcons } from '../primitives/Icon';
registerIcons({
  outline: {
    ArrowPathIcon: OutlineArrowPathIcon,
    ArrowUturnLeftIcon: OutlineArrowUturnLeftIcon,
    ArrowUturnRightIcon: OutlineArrowUturnRightIcon,
    BoldIcon: OutlineBoldIcon,
    ChatBubbleBottomCenterTextIcon: OutlineChatBubbleBottomCenterTextIcon,
    ChevronDownIcon: OutlineChevronDownIcon,
    CodeBracketIcon: OutlineCodeBracketIcon,
    CodeBracketSquareIcon: OutlineCodeBracketSquareIcon,
    ItalicIcon: OutlineItalicIcon,
    LinkIcon: OutlineLinkIcon,
    ListBulletIcon: OutlineListBulletIcon,
    MagnifyingGlassIcon: OutlineMagnifyingGlassIcon,
    MinusIcon: OutlineMinusIcon,
    NoSymbolIcon: OutlineNoSymbolIcon,
    NumberedListIcon: OutlineNumberedListIcon,
    PaintBrushIcon: OutlinePaintBrushIcon,
    PaperClipIcon: OutlinePaperClipIcon,
    RectangleGroupIcon: OutlineRectangleGroupIcon,
    RectangleStackIcon: OutlineRectangleStackIcon,
    Squares2X2Icon: OutlineSquares2X2Icon,
    SquaresPlusIcon: OutlineSquaresPlusIcon,
    StrikethroughIcon: OutlineStrikethroughIcon,
    SwatchIcon: OutlineSwatchIcon,
    TableCellsIcon: OutlineTableCellsIcon,
    TrashIcon: OutlineTrashIcon,
    UnderlineIcon: OutlineUnderlineIcon,
    VariableIcon: OutlineVariableIcon,
    WindowIcon: OutlineWindowIcon,
    XMarkIcon: OutlineXMarkIcon,
  },
});
/* </generated-icons> */

export type {
  RichEditorCustomBlockDef,
  RichEditorProps,
  RichEditorTextColor,
  RichEditorToolbarButton,
  RichEditorToolbarButtonGroup,
  RichEditorToolbarItem,
} from './rich-editor-types';
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    textColor: {
      setTextColor: (options: { color: string }) => ReturnType;
      unsetTextColor: () => ReturnType;
    };
    small: {
      toggleSmall: () => ReturnType;
    };
    lead: {
      toggleLead: () => ReturnType;
    };
    grid: {
      insertGrid: (options?: { columns?: number[]; fromBreakpoint?: string }) => ReturnType;
      addGridColumnBefore: () => ReturnType;
      addGridColumnAfter: () => ReturnType;
      deleteGridColumn: () => ReturnType;
      deleteGrid: () => ReturnType;
    };
  }
}

/** Filament ToolbarButtonGroup: related tools behind one dropdown trigger. */

/** Tailwind palette defaults (600 light / 400 dark) — TextColor::getDefaults(). */
const DEFAULT_TEXT_COLORS: Record<string, RichEditorTextColor> = {
  slate: { label: 'Slate', color: '#475569', darkColor: '#94a3b8' },
  gray: { label: 'Gray', color: '#4b5563', darkColor: '#9ca3af' },
  zinc: { label: 'Zinc', color: '#52525b', darkColor: '#a1a1aa' },
  neutral: { label: 'Neutral', color: '#525252', darkColor: '#a3a3a3' },
  stone: { label: 'Stone', color: '#57534e', darkColor: '#a8a29e' },
  red: { label: 'Red', color: '#dc2626', darkColor: '#f87171' },
  orange: { label: 'Orange', color: '#ea580c', darkColor: '#fb923c' },
  amber: { label: 'Amber', color: '#d97706', darkColor: '#fbbf24' },
  yellow: { label: 'Yellow', color: '#ca8a04', darkColor: '#facc15' },
  lime: { label: 'Lime', color: '#65a30d', darkColor: '#a3e635' },
  green: { label: 'Green', color: '#16a34a', darkColor: '#4ade80' },
  emerald: { label: 'Emerald', color: '#059669', darkColor: '#34d399' },
  teal: { label: 'Teal', color: '#0d9488', darkColor: '#2dd4bf' },
  cyan: { label: 'Cyan', color: '#0891b2', darkColor: '#22d3ee' },
  sky: { label: 'Sky', color: '#0284c7', darkColor: '#38bdf8' },
  blue: { label: 'Blue', color: '#2563eb', darkColor: '#60a5fa' },
  indigo: { label: 'Indigo', color: '#4f46e5', darkColor: '#818cf8' },
  violet: { label: 'Violet', color: '#7c3aed', darkColor: '#a78bfa' },
  purple: { label: 'Purple', color: '#9333ea', darkColor: '#c084fc' },
  fuchsia: { label: 'Fuchsia', color: '#c026d3', darkColor: '#e879f9' },
  pink: { label: 'Pink', color: '#db2777', darkColor: '#f472b6' },
  rose: { label: 'Rose', color: '#e11d48', darkColor: '#fb7185' },
};

function resolveTextColors(
  input: RichEditorProps['textColors'],
): Record<string, RichEditorTextColor> {
  if (!input) return DEFAULT_TEXT_COLORS;
  const resolved: Record<string, RichEditorTextColor> = {};
  for (const [name, value] of Object.entries(input)) {
    resolved[name] =
      typeof value === 'string' ? { label: value, color: name } : value;
  }
  return resolved;
}

const SAFE_COLOR =
  /^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|[a-z]+|(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([^();:"']*\))$/i;

/* ------------------------------------------------------------------ */
/* Filament-custom TipTap extensions (shapes per extension-*.js)       */
/* ------------------------------------------------------------------ */

function createTextColorExtension(colors: Record<string, RichEditorTextColor>) {
  return Mark.create({
    name: 'textColor',
    parseHTML() {
      return [
        {
          tag: 'span',
          getAttrs: (element) =>
            (element as HTMLElement).classList?.contains('color') ? null : false,
        },
      ];
    },
    renderHTML({ HTMLAttributes }) {
      const colorName = HTMLAttributes['data-color'] as string | undefined;
      const config = colorName ? colors[colorName] : undefined;
      const style = config
        ? `--color: ${config.color}; --dark-color: ${config.darkColor ?? config.color}`
        : colorName && SAFE_COLOR.test(colorName)
          ? `--color: ${colorName}; --dark-color: ${colorName}`
          : undefined;
      return [
        'span',
        mergeAttributes(HTMLAttributes, { class: 'color', ...(style ? { style } : {}) }),
        0,
      ];
    },
    addAttributes() {
      return {
        'data-color': {
          default: null,
          parseHTML: (element: HTMLElement) => element.getAttribute('data-color'),
          renderHTML: (attributes: Record<string, unknown>) =>
            attributes['data-color'] ? { 'data-color': attributes['data-color'] } : {},
        },
      };
    },
    addCommands() {
      return {
        setTextColor:
          ({ color }) =>
          ({ commands }) =>
            commands.setMark(this.name, { 'data-color': color }),
        unsetTextColor:
          () =>
          ({ commands }) =>
            commands.unsetMark(this.name),
      };
    },
  });
}

const SmallMark = Mark.create({
  name: 'small',
  parseHTML() {
    return [{ tag: 'small' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['small', HTMLAttributes, 0];
  },
  addCommands() {
    return {
      toggleSmall:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
});

const LeadNode = TipTapNode.create({
  name: 'lead',
  group: 'block',
  content: 'block+',
  parseHTML() {
    return [
      {
        tag: 'div',
        getAttrs: (element) =>
          (element as HTMLElement).classList.contains('lead') ? null : false,
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'lead' }), 0];
  },
  addCommands() {
    return {
      toggleLead:
        () =>
        ({ commands }) =>
          commands.toggleWrap(this.name),
    };
  },
});

const GridColumnNode = TipTapNode.create({
  name: 'gridColumn',
  content: 'block+',
  isolating: true,
  addAttributes() {
    return {
      'data-col-span': {
        default: 1,
        parseHTML: (element: HTMLElement) =>
          Number(element.getAttribute('data-col-span')) || 1,
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'div',
        getAttrs: (element) =>
          (element as HTMLElement).classList.contains('grid-layout-col') ? null : false,
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'grid-layout-col' }), 0];
  },
});

function findAncestor(editor: Editor, name: string): { pos: number; nodeSize: number } | null {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === name) return { pos: $from.before(depth), nodeSize: node.nodeSize };
  }
  return null;
}

const GridNode = TipTapNode.create({
  name: 'grid',
  group: 'block',
  defining: true,
  isolating: true,
  allowGapCursor: false,
  content: 'gridColumn+',
  addAttributes() {
    return {
      'data-cols': {
        default: 2,
        parseHTML: (element: HTMLElement) =>
          Number(element.getAttribute('data-cols')) || 2,
      },
      'data-from-breakpoint': {
        default: 'lg',
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-from-breakpoint') ?? 'lg',
      },
      style: {
        default: null,
        parseHTML: () => null,
        renderHTML: (attributes: Record<string, unknown>) => ({
          style: `--cols: repeat(${Math.max(1, Number(attributes['data-cols']) || 1)}, minmax(0, 1fr))`,
        }),
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'div',
        getAttrs: (element) =>
          (element as HTMLElement).classList.contains('grid-layout') ? null : false,
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'grid-layout' }), 0];
  },
  addCommands() {
    return {
      insertGrid:
        (options = {}) =>
        ({ chain }) => {
          const spans = options.columns?.length ? options.columns : [1, 1];
          return chain()
            .insertContent({
              type: this.name,
              attrs: {
                'data-cols': spans.reduce((a, b) => a + b, 0),
                'data-from-breakpoint': options.fromBreakpoint ?? 'lg',
              },
              content: spans.map((span) => ({
                type: 'gridColumn',
                attrs: { 'data-col-span': span },
                content: [{ type: 'paragraph' }],
              })),
            })
            .run();
        },
      addGridColumnBefore:
        () =>
        ({ editor }) => addGridColumn(editor, false),
      addGridColumnAfter:
        () =>
        ({ editor }) => addGridColumn(editor, true),
      deleteGridColumn:
        () =>
        ({ editor }) => {
          const grid = findAncestor(editor, 'grid');
          const column = findAncestor(editor, 'gridColumn');
          if (!grid || !column) return false;
          const gridNode = editor.state.doc.nodeAt(grid.pos);
          if (!gridNode || gridNode.childCount <= 1) return false;
          const { tr } = editor.state;
          tr.delete(column.pos, column.pos + column.nodeSize);
          tr.setNodeMarkup(grid.pos, undefined, {
            ...gridNode.attrs,
            'data-cols': Math.max(1, Number(gridNode.attrs['data-cols']) - 1),
          });
          editor.view.dispatch(tr.scrollIntoView());
          return true;
        },
      deleteGrid:
        () =>
        ({ editor }) => {
          const grid = findAncestor(editor, 'grid');
          if (!grid) return false;
          const gridNode = editor.state.doc.nodeAt(grid.pos);
          if (!gridNode) return false;
          const content: unknown[] = [];
          gridNode.forEach((column) => column.forEach((node) => content.push(node.toJSON())));
          return editor
            .chain()
            .focus()
            .deleteRange({ from: grid.pos, to: grid.pos + grid.nodeSize })
            .insertContentAt(grid.pos, content as never)
            .run();
        },
    };
  },
});

function addGridColumn(editor: Editor, after: boolean): boolean {
  const grid = findAncestor(editor, 'grid');
  const column = findAncestor(editor, 'gridColumn');
  if (!grid || !column) return false;
  const gridNode = editor.state.doc.nodeAt(grid.pos);
  if (!gridNode || gridNode.childCount >= 12) return false;
  // Filament only adds columns to symmetric grids.
  let symmetric = true;
  gridNode.forEach((col) => {
    if (Number(col.attrs['data-col-span']) !== 1) symmetric = false;
  });
  if (!symmetric) return false;
  const columnNode = editor.schema.nodes.gridColumn.createAndFill({ 'data-col-span': 1 });
  if (!columnNode) return false;
  const { tr } = editor.state;
  tr.setNodeMarkup(grid.pos, undefined, {
    ...gridNode.attrs,
    'data-cols': gridNode.childCount + 1,
  });
  tr.insert(after ? column.pos + column.nodeSize : column.pos, columnNode);
  editor.view.dispatch(tr.scrollIntoView());
  return true;
}

const MergeTagNode = TipTapNode.create({
  name: 'mergeTag',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      'data-id': {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-id'),
      },
      label: {
        default: null,
        parseHTML: (element: HTMLElement) => element.textContent,
        renderHTML: () => ({}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-type="mergeTag"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { 'data-type': 'mergeTag' }),
      String(node.attrs.label ?? node.attrs['data-id'] ?? ''),
    ];
  },
});


const MentionNode = TipTapNode.create({
  name: 'mention',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-id'),
        renderHTML: (attributes: Record<string, unknown>) =>
          attributes.id ? { 'data-id': attributes.id } : {},
      },
      label: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-label'),
        renderHTML: (attributes: Record<string, unknown>) =>
          attributes.label ? { 'data-label': attributes.label } : {},
      },
      char: {
        default: '@',
        parseHTML: (element: HTMLElement) => element.getAttribute('data-char') ?? '@',
        renderHTML: (attributes: Record<string, unknown>) =>
          attributes.char ? { 'data-char': attributes.char } : {},
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-id][data-label]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { class: 'fi-fo-rich-editor-mention' }),
      `${node.attrs.char ?? '@'}${node.attrs.label ?? ''}`,
    ];
  },
  renderText({ node }) {
    return `${node.attrs.char ?? '@'}${node.attrs.label ?? ''}`;
  },
});

const CustomBlockNode = TipTapNode.create({
  name: 'customBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      'data-id': {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-id'),
      },
      label: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.querySelector('.fi-fo-rich-editor-custom-block-heading')?.textContent ??
          element.getAttribute('data-label'),
        renderHTML: () => ({}),
      },
      templateText: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.querySelector('.fi-fo-rich-editor-custom-block-preview')?.textContent ??
          element.getAttribute('data-template'),
        renderHTML: () => ({}),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="customBlock"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'customBlock' }),
      [
        'div',
        { class: 'fi-fo-rich-editor-custom-block-header' },
        [
          'span',
          { class: 'fi-fo-rich-editor-custom-block-heading' },
          String(node.attrs.label ?? node.attrs['data-id'] ?? ''),
        ],
      ],
      [
        'div',
        { class: 'fi-fo-rich-editor-custom-block-preview' },
        String(node.attrs.templateText ?? ''),
      ],
    ];
  },
});

/* ------------------------------------------------------------------ */
/* Tool registry (labels/icons/active state per RichEditor.php setUp)  */
/* ------------------------------------------------------------------ */

interface ToolDef {
  label: string;
  icon?: IconName;
  glyph?: ReactNode;
  toggle?: boolean;
  /** editor.isActive(name, options) */
  activeName?: string;
  activeOptions?: Record<string, unknown>;
}

// Filament's fi-o-h* / fi-o-subscript / fi-o-superscript / fi-o-align-*
// glyphs are text/line marks, not Heroicons; render them at the same
// 20px optical size as the Heroicon tools beside them.
const headingGlyph = (level: number) => (
  <span aria-hidden="true" className="fi-fo-rich-editor-glyph">
    H{level}
  </span>
);

const alignGlyph = (align: 'start' | 'center' | 'end' | 'justify') => {
  const lines: [number, number][] =
    align === 'justify'
      ? [[3, 21], [3, 21], [3, 21], [3, 21]]
      : align === 'center'
        ? [[3, 21], [6, 18], [3, 21], [7.5, 16.5]]
        : align === 'end'
          ? [[3, 21], [9, 21], [3, 21], [12, 21]]
          : [[3, 21], [3, 15], [3, 21], [3, 12]];
  return (
    <svg
      aria-hidden="true"
      className="fi-fo-rich-editor-glyph-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {lines.map(([x1, x2], i) => (
        <line key={i} x1={x1} x2={x2} y1={5 + i * 4.5} y2={5 + i * 4.5} />
      ))}
    </svg>
  );
};

const TOOL_DEFS: Record<RichEditorToolbarButton, ToolDef> = {
  bold: { label: 'Bold', icon: 'o-bold', toggle: true },
  italic: { label: 'Italic', icon: 'o-italic', toggle: true },
  underline: { label: 'Underline', icon: 'o-underline', toggle: true },
  strike: { label: 'Strikethrough', icon: 'o-strikethrough', toggle: true },
  subscript: {
    label: 'Subscript',
    glyph: (
      <span aria-hidden="true" className="fi-fo-rich-editor-glyph">
        x<sub>2</sub>
      </span>
    ),
    toggle: true,
  },
  superscript: {
    label: 'Superscript',
    glyph: (
      <span aria-hidden="true" className="fi-fo-rich-editor-glyph">
        x<sup>2</sup>
      </span>
    ),
    toggle: true,
  },
  link: { label: 'Link', icon: 'o-link', toggle: true },
  textColor: { label: 'Text color', icon: 'o-swatch', toggle: true },
  h1: { label: 'Heading 1', glyph: headingGlyph(1), toggle: true, activeName: 'heading', activeOptions: { level: 1 } },
  h2: { label: 'Heading 2', glyph: headingGlyph(2), toggle: true, activeName: 'heading', activeOptions: { level: 2 } },
  h3: { label: 'Heading 3', glyph: headingGlyph(3), toggle: true, activeName: 'heading', activeOptions: { level: 3 } },
  paragraph: { label: 'Paragraph', glyph: <span aria-hidden="true" className="fi-fo-rich-editor-glyph">¶</span>, toggle: true },
  h4: { label: 'Heading 4', glyph: headingGlyph(4), toggle: true, activeName: 'heading', activeOptions: { level: 4 } },
  h5: { label: 'Heading 5', glyph: headingGlyph(5), toggle: true, activeName: 'heading', activeOptions: { level: 5 } },
  h6: { label: 'Heading 6', glyph: headingGlyph(6), toggle: true, activeName: 'heading', activeOptions: { level: 6 } },
  blockquote: { label: 'Blockquote', icon: 'o-chat-bubble-bottom-center-text', toggle: true },
  code: { label: 'Code', icon: 'o-code-bracket', toggle: true },
  codeBlock: { label: 'Code block', icon: 'o-code-bracket-square', toggle: true },
  bulletList: { label: 'Bullet list', icon: 'o-list-bullet', toggle: true },
  orderedList: { label: 'Ordered list', icon: 'o-numbered-list', toggle: true },
  table: { label: 'Table', icon: 'o-table-cells' },
  tableAddColumnBefore: { label: 'Add column before', icon: 'o-table-cells' },
  tableAddColumnAfter: { label: 'Add column after', icon: 'o-table-cells' },
  tableDeleteColumn: { label: 'Delete column', icon: 'o-table-cells' },
  tableAddRowBefore: { label: 'Add row before', icon: 'o-table-cells' },
  tableAddRowAfter: { label: 'Add row after', icon: 'o-table-cells' },
  tableDeleteRow: { label: 'Delete row', icon: 'o-table-cells' },
  tableMergeCells: { label: 'Merge cells', icon: 'o-squares-plus' },
  tableSplitCell: { label: 'Split cell', icon: 'o-squares-2-x-2' },
  tableToggleHeaderRow: { label: 'Toggle header row', icon: 'o-rectangle-group' },
  tableToggleHeaderCell: { label: 'Toggle header cell', icon: 'o-rectangle-stack' },
  tableDelete: { label: 'Delete table', icon: 'o-trash' },
  attachFiles: { label: 'Attach files', icon: 'o-paper-clip', activeName: 'image' },
  customBlocks: { label: 'Custom blocks', icon: 'o-squares-plus' },
  mergeTags: { label: 'Merge tags', icon: 'o-variable' },
  horizontalRule: { label: 'Horizontal rule', icon: 'o-minus' },
  highlight: { label: 'Highlight', icon: 'o-paint-brush', toggle: true },
  small: {
    label: 'Small',
    glyph: (
      <span aria-hidden="true" className="fi-fo-rich-editor-glyph fi-fo-rich-editor-glyph-small">
        A
      </span>
    ),
    toggle: true,
  },
  lead: {
    label: 'Lead',
    glyph: (
      <span aria-hidden="true" className="fi-fo-rich-editor-glyph fi-fo-rich-editor-glyph-lead">
        A
      </span>
    ),
    toggle: true,
  },
  undo: { label: 'Undo', icon: 'o-arrow-uturn-left' },
  redo: { label: 'Redo', icon: 'o-arrow-uturn-right' },
  alignStart: { label: 'Align start', glyph: alignGlyph('start'), toggle: true },
  alignCenter: { label: 'Align center', glyph: alignGlyph('center'), toggle: true },
  alignEnd: { label: 'Align end', glyph: alignGlyph('end'), toggle: true },
  alignJustify: { label: 'Align justify', glyph: alignGlyph('justify'), toggle: true },
  grid: { label: 'Grid', icon: 'o-squares-2-x-2' },
  gridAddColumnBefore: { label: 'Add column before', icon: 'o-table-cells' },
  gridAddColumnAfter: { label: 'Add column after', icon: 'o-table-cells' },
  gridDeleteColumn: { label: 'Delete column', icon: 'o-table-cells' },
  gridDelete: { label: 'Delete grid', icon: 'o-trash' },
  details: { label: 'Details', icon: 'o-window' },
  clearFormatting: { label: 'Clear formatting', icon: 'o-no-symbol' },
};

const DEFAULT_FLOATING_TOOLBARS: Record<string, RichEditorToolbarButton[]> = {
  grid: ['gridAddColumnBefore', 'gridAddColumnAfter', 'gridDeleteColumn', 'gridDelete'],
  table: [
    'tableAddColumnBefore',
    'tableAddColumnAfter',
    'tableDeleteColumn',
    'tableAddRowBefore',
    'tableAddRowAfter',
    'tableDeleteRow',
    'tableMergeCells',
    'tableSplitCell',
    'tableToggleHeaderRow',
    'tableToggleHeaderCell',
    'tableDelete',
  ],
};

type PanelName = 'customBlocks' | 'mergeTags';
type ActionName = 'link' | 'textColor' | 'attachFiles' | 'grid';

const GRID_PRESETS: Record<string, { label: string; columns: number[] }> = {
  two: { label: 'Two columns', columns: [1, 1] },
  three: { label: 'Three columns', columns: [1, 1, 1] },
  four: { label: 'Four columns', columns: [1, 1, 1, 1] },
  five: { label: 'Five columns', columns: [1, 1, 1, 1, 1] },
  two_start_third: { label: 'Two columns, start third', columns: [1, 2] },
  two_end_third: { label: 'Two columns, end third', columns: [2, 1] },
  two_start_fourth: { label: 'Two columns, start fourth', columns: [1, 3] },
  two_end_fourth: { label: 'Two columns, end fourth', columns: [3, 1] },
};

export function RichEditor({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  json = false,
  mentions,
  plugins,
  toolbarButtons,
  floatingToolbars,
  mergeTags,
  customBlocks,
  activePanel: activePanelProp = null,
  customBlocksGrid = false,
  searchableCustomBlocks = false,
  stickyToolbar = false,
  stickyPanels = false,
  stickyOffset,
  textColors: textColorsProp,
  customTextColors = false,
  resizableImages = false,
  onUploadAttachment,
  fileAttachmentsAcceptedFileTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  fileAttachmentsMaxSize = 12288,
  linkProtocols = ['http', 'https', 'ftp', 'ftps', 'mailto', 'tel', 'callto', 'sms', 'cid', 'xmpp'],
  loading = false,
  minHeight = '10rem',
  maxHeight,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  autofocus,
  error,
  showAllValidationMessages,
  placeholder,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  className = '',
}: RichEditorProps) {
  const autoId = useId();
  const id = providedId ?? `fi-rich-${autoId}`;
  const schema = useSchema();
  const [boundValue, setBoundValue] = useSchemaField<
    string | RichEditorDocument | null
  >(
    name,
    valueProp,
    onChangeProp
      ? (next) => onChangeProp(next ?? (json ? { type: 'doc', content: [] } : ''))
      : undefined,
    defaultValue
  );
  const value = boundValue ?? null;
  const onChange = (next: string | RichEditorDocument) => setBoundValue(next);
  const initialContent = useMemo(() => {
    if (!json) return typeof value === 'string' ? value : '';
    if (value && typeof value === 'object') return value;
    if (typeof value === 'string' && value.trim().startsWith('{')) {
      try {
        return JSON.parse(value) as RichEditorDocument;
      } catch {
        return value;
      }
    }
    return typeof value === 'string' ? value : '';
    // Initial content only; external sync effect handles later changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownAnchorRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const uploadRef = useRef(onUploadAttachment);
  uploadRef.current = onUploadAttachment;
  const jsonRef = useRef(json);
  jsonRef.current = json;
  const detectMentionRef = useRef<(editor: Editor) => void>(() => {});
  const insertMentionRef = useRef<(item: RichEditorMentionItem) => void>(() => {});
  const placeholderRef = useRef(placeholder);
  placeholderRef.current = placeholder;
  const lastHtmlRef = useRef<string>(typeof value === 'string' ? value : JSON.stringify(value ?? ''));

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });
  const isBlocked = isDisabled || readOnly || loading;

  const textColors = useMemo(() => resolveTextColors(textColorsProp), [textColorsProp]);
  const mergeTagEntries = useMemo<[string, string][]>(() => {
    if (!mergeTags) return [];
    if (Array.isArray(mergeTags)) return mergeTags.map((tag) => [tag, tag]);
    return Object.entries(mergeTags as Record<string, string>);
  }, [mergeTags]);

  const resolvedToolbar = useMemo<readonly (readonly RichEditorToolbarItem[])[]>(() => {
    if (toolbarButtons) return toolbarButtons;
    return [
      ['bold', 'italic', 'underline', 'strike', 'subscript', 'superscript', 'link'],
      ['h2', 'h3'],
      ['alignStart', 'alignCenter', 'alignEnd'],
      ['blockquote', 'codeBlock', 'bulletList', 'orderedList'],
      [
        'table',
        'attachFiles',
        ...(customBlocks?.length ? (['customBlocks'] as const) : []),
        ...(mergeTagEntries.length ? (['mergeTags'] as const) : []),
      ],
      ['undo', 'redo'],
    ];
  }, [toolbarButtons, customBlocks, mergeTagEntries]);

  const resolvedFloating = useMemo(() => {
    if (floatingToolbars === false) return {};
    return floatingToolbars ?? DEFAULT_FLOATING_TOOLBARS;
  }, [floatingToolbars]);

  const [openPanel, setOpenPanel] = useState<PanelName | null>(activePanelProp);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [openAction, setOpenAction] = useState<ActionName | null>(null);
  const [customBlockSearch, setCustomBlockSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const [, setEditorTick] = useState(0);
  const [floating, setFloating] = useState<{
    node: string;
    top: number;
    left: number;
  } | null>(null);
  const [mentionState, setMentionState] = useState<{
    providerIndex: number;
    query: string;
    from: number;
    to: number;
    items: readonly RichEditorMentionItem[];
    activeIndex: number;
    loading: boolean;
  } | null>(null);
  const mentionStateRef = useRef(mentionState);
  mentionStateRef.current = mentionState;
  const mentionsRef = useRef(mentions);
  mentionsRef.current = mentions;

  // Action modal form state
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(false);
  const [colorChoice, setColorChoice] = useState('');
  const [customColor, setCustomColor] = useState('#000000');
  const [attachAlt, setAttachAlt] = useState('');
  const [attachFile, setAttachFile] = useState<File | null>(null);
  const [gridPreset, setGridPreset] = useState('two');
  const [gridBreakpoint, setGridBreakpoint] = useState('lg');
  const [gridColumns, setGridColumns] = useState(2);

  const errors = useFieldErrors(name, error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const validateFile = useCallback(
    (file: File): string | null => {
      if (
        fileAttachmentsAcceptedFileTypes.length &&
        !fileAttachmentsAcceptedFileTypes.includes(file.type)
      ) {
        return `File type not accepted. Accepted types: ${fileAttachmentsAcceptedFileTypes.join(', ')}`;
      }
      if (fileAttachmentsMaxSize && file.size > fileAttachmentsMaxSize * 1024) {
        return `File is too large. Maximum size: ${fileAttachmentsMaxSize} KB`;
      }
      return null;
    },
    [fileAttachmentsAcceptedFileTypes, fileAttachmentsMaxSize],
  );

  const uploadFile = useCallback(
    async (file: File): Promise<string | null> => {
      const problem = validateFile(file);
      if (problem) {
        setFileMessage(problem);
        return null;
      }
      setFileMessage(null);
      setUploading(true);
      try {
        return uploadRef.current
          ? await uploadRef.current(file)
          : URL.createObjectURL(file);
      } catch {
        setFileMessage('Upload failed');
        return null;
      } finally {
        setUploading(false);
      }
    },
    [validateFile],
  );

  const editor = useEditor({
    immediatelyRender: false,
    editable: !isBlocked,
    content: initialContent,
    extensions: [
      Document,
      Paragraph,
      Text,
      Blockquote,
      Bold,
      BulletList,
      Code,
      CodeBlock,
      CustomBlockNode,
      Details,
      DetailsSummary,
      DetailsContent,
      Dropcursor.configure({ class: 'fi-not-prose' }),
      Gapcursor,
      GridNode,
      GridColumnNode,
      HardBreak,
      Heading,
      Highlight,
      HorizontalRule,
      Italic,
      Image.configure({
        inline: true,
        allowBase64: true,
        resize: {
          enabled: resizableImages,
          alwaysPreserveAspectRatio: true,
        },
      }),
      LeadNode,
      Link.configure({
        autolink: true,
        HTMLAttributes: { target: null, rel: null },
        openOnClick: false,
        protocols: [...linkProtocols],
      }),
      ListItem,
      MergeTagNode,
      MentionNode,
      OrderedList,
      Placeholder.configure({
        placeholder: () => placeholderRef.current ?? '',
        showOnlyWhenEditable: false,
      }),
      createTextColorExtension(textColors),
      SmallMark,
      Strike,
      Subscript,
      Superscript,
      TableKit.configure({ table: { resizable: true } }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['start', 'center', 'end', 'justify', 'left', 'right'],
        defaultAlignment: 'start',
      }),
      Underline,
      UndoRedo,
      ...(plugins ?? []).flatMap((plugin) => plugin.extensions ?? []),
    ],
    editorProps: {
      attributes: {
        id: `${id}-content`,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': `${id}-label`,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(hasErrors ? { 'aria-invalid': 'true' } : {}),
        ...(label ? { 'aria-label': String(label) } : {}),
      },
      handleKeyDown: (_view, event) => {
        const mention = mentionStateRef.current;
        if (!mention) return false;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const delta = event.key === 'ArrowDown' ? 1 : -1;
          setMentionState((prev) =>
            prev
              ? {
                  ...prev,
                  activeIndex:
                    (prev.activeIndex + delta + Math.max(1, prev.items.length)) %
                    Math.max(1, prev.items.length),
                }
              : prev
          );
          return true;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          const item = mention.items[mention.activeIndex];
          if (!item) return false;
          event.preventDefault();
          insertMentionRef.current(item);
          return true;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          setMentionState(null);
          return true;
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((file) =>
          file.type.startsWith('image/'),
        );
        const mergeTag = event.dataTransfer?.getData('mergeTag');
        const customBlock = event.dataTransfer?.getData('customBlock');
        if (!files.length && !mergeTag && !customBlock) return false;
        event.preventDefault();
        const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
        const pos = coords?.pos;
        if (mergeTag) {
          const entry = mergeTagEntries.find(([tagId]) => tagId === mergeTag);
          insertMergeTag(mergeTag, entry?.[1] ?? mergeTag, pos);
        } else if (customBlock) {
          const block = customBlocks?.find((b) => b.id === customBlock);
          if (block) insertCustomBlock(block, pos);
        } else {
          files.forEach((file) => {
            void uploadFile(file).then((src) => {
              if (src) insertImage(src, file.name, pos);
            });
          });
        }
        return true;
      },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((file) =>
          file.type.startsWith('image/'),
        );
        if (!files.length) return false;
        event.preventDefault();
        files.forEach((file) => {
          void uploadFile(file).then((src) => {
            if (src) insertImage(src, file.name);
          });
        });
        return true;
      },
    },
    onUpdate: ({ editor: current }) => {
      if (jsonRef.current) {
        const doc = current.getJSON() as RichEditorDocument;
        lastHtmlRef.current = JSON.stringify(doc);
        onChangeRef.current(doc);
      } else {
        const html = current.getHTML();
        lastHtmlRef.current = html;
        onChangeRef.current(html === '<p></p>' ? '' : html);
      }
      detectMentionRef.current(current);
      setEditorTick((tick) => tick + 1);
    },
    onSelectionUpdate: ({ editor: current }) => {
      detectMentionRef.current(current);
      setEditorTick((tick) => tick + 1);
    },
    onFocus: () => setEditorTick((tick) => tick + 1),
    onBlur: () => {
      setFloating(null);
      setEditorTick((tick) => tick + 1);
    },
  });

  useEffect(() => {
    editor?.setEditable(!isBlocked);
  }, [editor, isBlocked]);

  useEffect(() => {
    if (autofocus && editor && !isBlocked) {
      editor.commands.focus();
    }
    // Mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // External value sync (skip echoes of our own updates).
  useEffect(() => {
    if (!editor) return;
    if (json) {
      const doc =
        value && typeof value === 'object'
          ? value
          : typeof value === 'string' && value.trim().startsWith('{')
            ? (() => {
                try {
                  return JSON.parse(value) as RichEditorDocument;
                } catch {
                  return null;
                }
              })()
            : null;
      const serialized = doc ? JSON.stringify(doc) : '';
      if (doc && serialized !== lastHtmlRef.current) {
        lastHtmlRef.current = serialized;
        editor.commands.setContent(doc, { emitUpdate: false });
      }
      return;
    }
    const next = typeof value === 'string' ? value : '';
    if (next !== lastHtmlRef.current && next !== editor.getHTML()) {
      lastHtmlRef.current = next;
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, value, json]);

  // Mention detection: trigger character + query before the cursor.
  detectMentionRef.current = (current: Editor) => {
    const providers = mentionsRef.current;
    if (!providers?.length || isBlocked) {
      setMentionState(null);
      return;
    }
    const { from, empty } = current.state.selection;
    if (!empty) {
      setMentionState(null);
      return;
    }
    const textBefore = current.state.doc.textBetween(
      Math.max(0, from - 64),
      from,
      '\n',
      '\0'
    );
    for (let index = 0; index < providers.length; index += 1) {
      const provider = providers[index];
      const trigger = provider.triggerCharacter ?? '@';
      const escaped = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = textBefore.match(
        new RegExp(`(?:^|\\s)${escaped}([\\w.-]*)$`)
      );
      if (!match) continue;
      const query = match[1];
      const mentionFrom = from - query.length - trigger.length;
      const previous = mentionStateRef.current;
      if (
        previous &&
        previous.providerIndex === index &&
        previous.from === mentionFrom &&
        previous.query === query
      ) {
        return;
      }
      if (provider.getSearchResults) {
        setMentionState({
          providerIndex: index,
          query,
          from: mentionFrom,
          to: from,
          items: previous?.items ?? [],
          activeIndex: 0,
          loading: true,
        });
        Promise.resolve(provider.getSearchResults(query))
          .then((items) => {
            setMentionState((prev) =>
              prev && prev.from === mentionFrom && prev.query === query
                ? { ...prev, items, loading: false, activeIndex: 0 }
                : prev
            );
          })
          .catch(() => {
            setMentionState((prev) =>
              prev && prev.from === mentionFrom
                ? { ...prev, items: [], loading: false }
                : prev
            );
          });
      } else {
        const items = (provider.items ?? []).filter((item) =>
          item.label.toLowerCase().includes(query.toLowerCase())
        );
        setMentionState({
          providerIndex: index,
          query,
          from: mentionFrom,
          to: from,
          items,
          activeIndex: 0,
          loading: false,
        });
      }
      return;
    }
    setMentionState(null);
  };

  insertMentionRef.current = (item: RichEditorMentionItem) => {
    const mention = mentionStateRef.current;
    if (!editor || !mention) return;
    const provider = mentionsRef.current?.[mention.providerIndex];
    editor
      .chain()
      .focus()
      .deleteRange({ from: mention.from, to: mention.to })
      .insertContent({
        type: 'mention',
        attrs: {
          id: item.id,
          label: item.label,
          char: provider?.triggerCharacter ?? '@',
        },
      })
      .insertContent(' ')
      .run();
    setMentionState(null);
  };

  // Floating toolbar positioning for table/grid (Filament default floating toolbars).
  useEffect(() => {
    if (!editor || isBlocked) {
      setFloating(null);
      return;
    }
    const update = () => {
      const wrapper = wrapperRef.current;
      if (!wrapper || !editor.isFocused) {
        setFloating(null);
        return;
      }
      const node = Object.keys(resolvedFloating).find((name) => editor.isActive(name));
      if (!node) {
        setFloating(null);
        return;
      }
      const { from } = editor.state.selection;
      const coords = editor.view.coordsAtPos(from);
      const rect = wrapper.getBoundingClientRect();
      setFloating({
        node,
        top: coords.bottom - rect.top + 4,
        left: Math.max(0, coords.left - rect.left),
      });
    };
    editor.on('selectionUpdate', update);
    editor.on('update', update);
    editor.on('focus', update);
    return () => {
      editor.off('selectionUpdate', update);
      editor.off('update', update);
      editor.off('focus', update);
    };
  }, [editor, isBlocked, resolvedFloating]);

  const insertImage = useCallback(
    (src: string, alt: string, pos?: number) => {
      if (!editor) return;
      const chain = editor.chain().focus();
      if (pos !== undefined) chain.setTextSelection(pos);
      chain.setImage({ src, alt }).run();
    },
    [editor],
  );

  const insertMergeTag = useCallback(
    (tagId: string, tagLabel: string, pos?: number) => {
      if (!editor || isBlocked) return;
      const chain = editor.chain().focus();
      if (pos !== undefined) chain.setTextSelection(pos);
      chain
        .insertContent({ type: 'mergeTag', attrs: { 'data-id': tagId, label: tagLabel } })
        .run();
    },
    [editor, isBlocked],
  );

  const insertCustomBlock = useCallback(
    (block: RichEditorCustomBlockDef, pos?: number) => {
      if (!editor || isBlocked) return;
      const chain = editor.chain().focus();
      if (pos !== undefined) chain.setTextSelection(pos);
      chain
        .insertContent({
          type: 'customBlock',
          attrs: { 'data-id': block.id, label: block.label, templateText: block.templateText },
        })
        .run();
    },
    [editor, isBlocked],
  );

  const isToolActive = (tool: RichEditorToolbarButton): boolean => {
    if (!editor) return false;
    if (tool === 'customBlocks') return openPanel === 'customBlocks';
    if (tool === 'mergeTags') return openPanel === 'mergeTags';
    if (tool.startsWith('align')) {
      const alignment = tool.replace('align', '').toLowerCase();
      return editor.isActive({ textAlign: alignment });
    }
    if (tool.startsWith('grid') && tool !== 'grid') {
      return editor.isActive('grid');
    }
    const def = TOOL_DEFS[tool];
    return editor.isActive(def.activeName ?? tool, def.activeOptions);
  };

  const openToolAction = (action: ActionName) => {
    if (!editor) return;
    if (action === 'link') {
      setLinkUrl(editor.getAttributes('link').href ?? '');
      setLinkNewTab(editor.getAttributes('link').target === '_blank');
    } else if (action === 'textColor') {
      const current = editor.getAttributes('textColor')['data-color'] ?? '';
      setColorChoice(current in textColors ? current : '');
      if (current && !(current in textColors)) setCustomColor(current);
    } else if (action === 'attachFiles') {
      setAttachAlt(editor.getAttributes('image').alt ?? '');
      setAttachFile(null);
    }
    setOpenAction(action);
  };

  const runTool = (tool: RichEditorToolbarButton) => {
    if (!editor || isBlocked) return;
    setOpenDropdown(null);
    const chain = () => editor.chain().focus();
    switch (tool) {
      case 'bold': chain().toggleBold().run(); break;
      case 'italic': chain().toggleItalic().run(); break;
      case 'underline': chain().toggleUnderline().run(); break;
      case 'strike': chain().toggleStrike().run(); break;
      case 'subscript': chain().toggleSubscript().run(); break;
      case 'superscript': chain().toggleSuperscript().run(); break;
      case 'link': openToolAction('link'); break;
      case 'textColor': openToolAction('textColor'); break;
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
        chain().toggleHeading({ level: Number(tool.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6 }).run();
        break;
      case 'paragraph': chain().setParagraph().run(); break;
      case 'blockquote': chain().toggleBlockquote().run(); break;
      case 'code': chain().toggleCode().run(); break;
      case 'codeBlock': chain().toggleCodeBlock().run(); break;
      case 'bulletList': chain().toggleBulletList().run(); break;
      case 'orderedList': chain().toggleOrderedList().run(); break;
      case 'table': editor.commands.insertTable({ rows: 2, cols: 3, withHeaderRow: true }); break;
      case 'tableAddColumnBefore': chain().addColumnBefore().run(); break;
      case 'tableAddColumnAfter': chain().addColumnAfter().run(); break;
      case 'tableDeleteColumn': chain().deleteColumn().run(); break;
      case 'tableAddRowBefore': chain().addRowBefore().run(); break;
      case 'tableAddRowAfter': chain().addRowAfter().run(); break;
      case 'tableDeleteRow': chain().deleteRow().run(); break;
      case 'tableMergeCells': chain().mergeCells().run(); break;
      case 'tableSplitCell': chain().splitCell().run(); break;
      case 'tableToggleHeaderRow': chain().toggleHeaderRow().run(); break;
      case 'tableToggleHeaderCell': chain().toggleHeaderCell().run(); break;
      case 'tableDelete': chain().deleteTable().run(); break;
      case 'attachFiles': openToolAction('attachFiles'); break;
      case 'customBlocks':
        setOpenPanel((prev) => (prev === 'customBlocks' ? null : 'customBlocks'));
        break;
      case 'mergeTags':
        setOpenPanel((prev) => (prev === 'mergeTags' ? null : 'mergeTags'));
        break;
      case 'horizontalRule': chain().setHorizontalRule().run(); break;
      case 'highlight': chain().toggleHighlight().run(); break;
      case 'small': chain().toggleSmall().run(); break;
      case 'lead': chain().toggleLead().run(); break;
      case 'undo': chain().undo().run(); break;
      case 'redo': chain().redo().run(); break;
      case 'alignStart': chain().setTextAlign('start').run(); break;
      case 'alignCenter': chain().setTextAlign('center').run(); break;
      case 'alignEnd': chain().setTextAlign('end').run(); break;
      case 'alignJustify': chain().setTextAlign('justify').run(); break;
      case 'grid': openToolAction('grid'); break;
      case 'gridAddColumnBefore': chain().addGridColumnBefore().run(); break;
      case 'gridAddColumnAfter': chain().addGridColumnAfter().run(); break;
      case 'gridDeleteColumn': chain().deleteGridColumn().run(); break;
      case 'gridDelete': chain().deleteGrid().run(); break;
      case 'details': chain().setDetails().run(); break;
      case 'clearFormatting': chain().clearNodes().unsetAllMarks().run(); break;
    }
    setEditorTick((tick) => tick + 1);
  };

  const renderToolButton = (
    tool: RichEditorToolbarButton,
    options: { textual?: boolean; inDropdown?: boolean } = {},
  ) => {
    const def = TOOL_DEFS[tool];
    const active = isToolActive(tool);
    const gridToolDisabled =
      tool.startsWith('grid') && tool !== 'grid' && !editor?.isActive('grid');
    return (
      <button
        key={tool}
        type="button"
        data-rich-editor-tool={tool}
        title={def.label}
        aria-label={def.label}
        aria-pressed={def.toggle ? active : undefined}
        disabled={isBlocked || gridToolDisabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => runTool(tool)}
        className={[
          options.inDropdown
            ? 'fi-fo-rich-editor-dropdown-tool-option'
            : 'fi-fo-rich-editor-tool',
          active ? 'fi-active' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {def.icon ? <Icon name={def.icon} /> : def.glyph}
        {options.textual ? <span>{def.label}</span> : null}
      </button>
    );
  };

  const renderToolbarItem = (item: RichEditorToolbarItem, key: string) => {
    if (typeof item === 'string') return renderToolButton(item);
    const activeTool = item.buttons.find((tool) => isToolActive(tool));
    const triggerTool = activeTool ?? item.buttons[0];
    const triggerDef = TOOL_DEFS[triggerTool];
    const isOpen = openDropdown === key;
    return (
      <div
        key={key}
        className={[
          'fi-fo-rich-editor-dropdown-tool',
          item.textualButtons ? 'fi-fo-rich-editor-dropdown-tool-textual' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <button
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          disabled={isBlocked}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => { dropdownAnchorRef.current = event.currentTarget; setOpenDropdown(isOpen ? null : key); }}
          className={`fi-fo-rich-editor-dropdown-tool-trigger ${activeTool ? 'fi-active' : ''}`.trim()}
        >
          {item.icon ? (
            <Icon name={item.icon} />
          ) : triggerDef.icon ? (
            <Icon name={triggerDef.icon} />
          ) : (
            triggerDef.glyph
          )}
          <Icon name="o-chevron-down" size="xs" className="fi-fo-rich-editor-dropdown-tool-chevron" />
        </button>
        {isOpen ? (
          <FloatingPortal anchorRef={dropdownAnchorRef} offset={4} className="fi-fo-rich-editor">
            <div className="fi-fo-rich-editor-dropdown-tool-panel" role="menu" aria-label={item.label}>
              <div className="fi-fo-rich-editor-dropdown-tool-menu">
                {item.buttons.map((tool) =>
                  renderToolButton(tool, { textual: item.textualButtons, inDropdown: true }),
                )}
              </div>
            </div>
          </FloatingPortal>
        ) : null}
      </div>
    );
  };

  const submitAction = async () => {
    if (!editor || !openAction) return;
    if (openAction === 'link') {
      const chain = editor.chain().focus().extendMarkRange('link');
      if (!linkUrl.trim()) chain.unsetLink().run();
      else chain.setLink({ href: linkUrl.trim(), target: linkNewTab ? '_blank' : null }).run();
    } else if (openAction === 'textColor') {
      const color = colorChoice || (customTextColors ? customColor : '');
      const chain = editor.chain().focus().extendMarkRange('textColor');
      if (!color) chain.unsetTextColor().run();
      else chain.setTextColor({ color }).run();
    } else if (openAction === 'attachFiles') {
      const existingSrc = editor.getAttributes('image').src as string | undefined;
      if (attachFile) {
        const src = await uploadFile(attachFile);
        if (!src) return;
        if (existingSrc) {
          editor.chain().focus().updateAttributes('image', { src, alt: attachAlt }).run();
        } else {
          insertImage(src, attachAlt);
        }
      } else if (existingSrc) {
        editor.chain().focus().updateAttributes('image', { alt: attachAlt }).run();
      } else {
        return;
      }
    } else if (openAction === 'grid') {
      const preset = GRID_PRESETS[gridPreset];
      const columns =
        gridPreset === 'custom'
          ? Array.from({ length: Math.min(12, Math.max(2, gridColumns)) }, () => 1)
          : preset.columns;
      editor.chain().focus().insertGrid({ columns, fromBreakpoint: gridBreakpoint }).run();
    }
    setOpenAction(null);
    setEditorTick((tick) => tick + 1);
  };

  const visibleCustomBlocks = (customBlocks ?? []).filter((block) => {
    if (!searchableCustomBlocks || !customBlockSearch.trim()) return true;
    const query = customBlockSearch.trim().toLowerCase();
    return (
      block.label.toLowerCase().includes(query) ||
      (block.group ?? '').toLowerCase().includes(query)
    );
  });
  const customBlockGroups = useMemo(() => {
    const groups = new Map<string, RichEditorCustomBlockDef[]>();
    visibleCustomBlocks.forEach((block) => {
      const group = block.group ?? '';
      groups.set(group, [...(groups.get(group) ?? []), block]);
    });
    return [...groups.entries()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customBlocks, customBlockSearch, searchableCustomBlocks]);

  const actionModal = openAction ? (
    <Modal
      open
      onClose={() => setOpenAction(null)}
      width="lg"
      heading={
        {
          link: 'Link',
          textColor: 'Text color',
          attachFiles: 'Attach files',
          grid: 'Grid',
        }[openAction]
      }
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void submitAction()}
            className="fi-fo-rich-editor-action-btn fi-fo-rich-editor-action-btn-primary"
          >
            {openAction === 'grid' ? 'Insert' : 'Apply'}
          </button>
          <button
            type="button"
            onClick={() => setOpenAction(null)}
            className="fi-fo-rich-editor-action-btn"
          >
            Cancel
          </button>
        </div>
      }
    >
      {openAction === 'link' ? (
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            URL
            <input
              type="url"
              inputMode="url"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              className="fi-fo-rich-editor-action-input"
              placeholder="https://example.com"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={linkNewTab}
              onChange={(event) => setLinkNewTab(event.target.checked)}
            />
            Open in new tab
          </label>
        </div>
      ) : null}
      {openAction === 'textColor' ? (
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <span className="text-sm font-medium">Color</span>
            <div className="fi-fo-rich-editor-text-color-grid" role="listbox" aria-label="Color">
              <button
                type="button"
                role="option"
                aria-selected={colorChoice === ''}
                onClick={() => setColorChoice('')}
                className={`fi-fo-rich-editor-text-color-option ${colorChoice === '' ? 'fi-active' : ''}`.trim()}
              >
                <span className="fi-fo-rich-editor-text-color-preview fi-fo-rich-editor-text-color-preview-none" />
                None
              </button>
              {Object.entries(textColors).map(([name, color]) => (
                <button
                  key={name}
                  type="button"
                  role="option"
                  aria-selected={colorChoice === name}
                  onClick={() => setColorChoice(name)}
                  className={`fi-fo-rich-editor-text-color-option ${colorChoice === name ? 'fi-active' : ''}`.trim()}
                >
                  <span
                    className="fi-fo-rich-editor-text-color-preview"
                    style={
                      {
                        '--color': color.color,
                        '--dark-color': color.darkColor ?? color.color,
                      } as React.CSSProperties
                    }
                  />
                  {color.label}
                </button>
              ))}
            </div>
          </div>
          {customTextColors && !colorChoice ? (
            <label className="grid gap-1.5 text-sm font-medium">
              Custom color
              <input
                type="color"
                value={customColor}
                onChange={(event) => setCustomColor(event.target.value)}
                className="fi-fo-rich-editor-action-input h-10 cursor-pointer p-1"
              />
            </label>
          ) : null}
        </div>
      ) : null}
      {openAction === 'attachFiles' ? (
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            File
            <input
              ref={fileInputRef}
              type="file"
              accept={fileAttachmentsAcceptedFileTypes.join(',')}
              onChange={(event) => setAttachFile(event.target.files?.[0] ?? null)}
              className="fi-fo-rich-editor-action-input cursor-pointer"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Alt text
            <input
              type="text"
              maxLength={1000}
              value={attachAlt}
              onChange={(event) => setAttachAlt(event.target.value)}
              className="fi-fo-rich-editor-action-input"
            />
          </label>
        </div>
      ) : null}
      {openAction === 'grid' ? (
        <div className="grid grid-cols-2 gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Preset
            <select
              value={gridPreset}
              onChange={(event) => setGridPreset(event.target.value)}
              className="fi-fo-rich-editor-action-input cursor-pointer"
            >
              {Object.entries(GRID_PRESETS).map(([name, preset]) => (
                <option key={name} value={name}>
                  {preset.label}
                </option>
              ))}
              <option value="custom">Custom columns</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            From breakpoint
            <select
              value={gridBreakpoint}
              onChange={(event) => setGridBreakpoint(event.target.value)}
              className="fi-fo-rich-editor-action-input cursor-pointer"
            >
              {['default', 'sm', 'md', 'lg', 'xl', '2xl'].map((bp) => (
                <option key={bp} value={bp}>
                  {bp}
                </option>
              ))}
            </select>
          </label>
          {gridPreset === 'custom' ? (
            <label className="grid gap-1.5 text-sm font-medium">
              Columns
              <input
                type="number"
                min={2}
                max={12}
                value={gridColumns}
                onChange={(event) => setGridColumns(Number(event.target.value))}
                className="fi-fo-rich-editor-action-input"
              />
            </label>
          ) : null}
        </div>
      ) : null}
    </Modal>
  ) : null;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div
        ref={wrapperRef}
        id={id}
        role="group"
        aria-labelledby={`${id}-label`}
        className={[
          'fi-fo-rich-editor',
          isDisabled ? 'fi-disabled' : '',
          loading || uploading ? 'fi-loading' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={
          {
            '--min-height': minHeight ?? undefined,
            '--max-height': maxHeight ?? undefined,
            '--rich-editor-sticky-offset': stickyOffset,
          } as React.CSSProperties
        }
      >
        {!isDisabled && resolvedToolbar.length ? (
          <div
            role="toolbar"
            aria-label="Rich text formatting"
            data-rich-editor-toolbar="main"
            className={[
              'fi-fo-rich-editor-toolbar',
              stickyToolbar ? 'fi-fo-rich-editor-sticky-toolbar' : '',
              loading ? 'fi-loading' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {resolvedToolbar.map((group, groupIndex) => (
              <div key={groupIndex} className="fi-fo-rich-editor-toolbar-group">
                {group.map((item, itemIndex) =>
                  renderToolbarItem(item, `${groupIndex}-${itemIndex}`),
                )}
              </div>
            ))}
            {(plugins ?? []).some((plugin) => plugin.tools?.length) && (
              <div className="fi-fo-rich-editor-toolbar-group">
                {(plugins ?? []).flatMap((plugin) =>
                  (plugin.tools ?? []).map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      title={tool.label}
                      aria-label={tool.label}
                      aria-pressed={
                        editor && tool.isActive ? tool.isActive(editor) : undefined
                      }
                      disabled={isBlocked || !editor}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        if (editor) tool.run(editor);
                      }}
                      className={`fi-fo-rich-editor-tool ${
                        editor && tool.isActive?.(editor) ? 'fi-active' : ''
                      }`.trim()}
                    >
                      {tool.icon ? <Icon name={tool.icon} /> : tool.label}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        ) : null}

        {uploading ? (
          <div className="fi-fo-rich-editor-uploading-file-message" role="status">
            <Icon name="o-arrow-path" className="animate-spin" />
            <span>Uploading file…</span>
          </div>
        ) : fileMessage ? (
          <div className="fi-fo-rich-editor-file-validation-message" role="alert">
            <span>{fileMessage}</span>
          </div>
        ) : null}

        <div className="fi-fo-rich-editor-main">
          <div
            className="fi-fo-rich-editor-content fi-prose"
            style={{ minHeight: minHeight ?? undefined, maxHeight: maxHeight ?? undefined }}
          >
            <EditorContent editor={editor} />
            {mentionState && mentions?.[mentionState.providerIndex] && (
              <div
                role="listbox"
                aria-label={
                  mentions[mentionState.providerIndex].searchPrompt ?? 'Mentions'
                }
                className="fi-fo-rich-editor-mention-suggestions"
              >
                {mentionState.loading ? (
                  <p role="status">
                    {mentions[mentionState.providerIndex].searchingMessage ??
                      'Searching...'}
                  </p>
                ) : mentionState.items.length === 0 ? (
                  <p role="status">
                    {mentionState.query
                      ? (mentions[mentionState.providerIndex]
                          .noSearchResultsMessage ?? 'No results found.')
                      : (mentions[mentionState.providerIndex].noItemsMessage ??
                        'No options available.')}
                  </p>
                ) : (
                  mentionState.items.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={index === mentionState.activeIndex}
                      className={`fi-fo-rich-editor-mention-suggestion ${
                        index === mentionState.activeIndex ? 'fi-active' : ''
                      }`.trim()}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => insertMentionRef.current(item)}
                    >
                      {mentions[mentionState.providerIndex].triggerCharacter ?? '@'}
                      {item.label}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {!isDisabled && openPanel ? (
            <div
              className={[
                'fi-fo-rich-editor-panels',
                stickyPanels ? 'fi-fo-rich-editor-sticky-panels' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {openPanel === 'customBlocks' ? (
                <div className="fi-fo-rich-editor-panel">
                  <div className="fi-fo-rich-editor-panel-header">
                    <p className="fi-fo-rich-editor-panel-heading">Custom blocks</p>
                    <div className="fi-fo-rich-editor-panel-close-btn-ctn">
                      <button
                        type="button"
                        aria-label="Close panel"
                        onClick={() => setOpenPanel(null)}
                        className="fi-fo-rich-editor-panel-close-btn"
                      >
                        <Icon name="o-x-mark" />
                      </button>
                    </div>
                  </div>
                  {searchableCustomBlocks ? (
                    <div className="fi-fo-rich-editor-custom-blocks-search">
                      <Icon name="o-magnifying-glass" size="sm" />
                      <input
                        type="search"
                        value={customBlockSearch}
                        onChange={(event) => setCustomBlockSearch(event.target.value)}
                        aria-label="Search custom blocks"
                        placeholder="Search"
                        className="fi-fo-rich-editor-custom-blocks-search-input"
                      />
                    </div>
                  ) : null}
                  <div className="fi-fo-rich-editor-custom-blocks-ctn">
                    {customBlockGroups.map(([groupLabel, blocks]) => (
                      <div key={groupLabel || 'ungrouped'}>
                        {groupLabel ? (
                          <h4 className="fi-fo-rich-editor-custom-blocks-group-header">
                            {groupLabel}
                          </h4>
                        ) : null}
                        <div
                          className={[
                            'fi-fo-rich-editor-custom-blocks-list',
                            customBlocksGrid ? 'fi-fo-rich-editor-custom-blocks-grid' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          {blocks.map((block) => (
                            <button
                              key={block.id}
                              type="button"
                              draggable
                              data-block-id={block.id}
                              onClick={() => insertCustomBlock(block)}
                              onDragStart={(event) =>
                                event.dataTransfer.setData('customBlock', block.id)
                              }
                              className="fi-fo-rich-editor-custom-block-btn"
                            >
                              {block.icon ? (
                                <span className="fi-fo-rich-editor-custom-block-icon">
                                  <Icon name={block.icon} />
                                </span>
                              ) : null}
                              <span>{block.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    {searchableCustomBlocks && visibleCustomBlocks.length === 0 ? (
                      <p className="fi-fo-rich-editor-custom-blocks-no-results" role="status">
                        No custom blocks found.
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {openPanel === 'mergeTags' ? (
                <div className="fi-fo-rich-editor-panel">
                  <div className="fi-fo-rich-editor-panel-header">
                    <p className="fi-fo-rich-editor-panel-heading">Merge tags</p>
                    <div className="fi-fo-rich-editor-panel-close-btn-ctn">
                      <button
                        type="button"
                        aria-label="Close panel"
                        onClick={() => setOpenPanel(null)}
                        className="fi-fo-rich-editor-panel-close-btn"
                      >
                        <Icon name="o-x-mark" />
                      </button>
                    </div>
                  </div>
                  <div className="fi-fo-rich-editor-merge-tags-list">
                    {mergeTagEntries.map(([tagId, tagLabel]) => (
                      <button
                        key={tagId}
                        type="button"
                        draggable
                        onClick={() => insertMergeTag(tagId, tagLabel)}
                        onDragStart={(event) =>
                          event.dataTransfer.setData('mergeTag', tagId)
                        }
                        className="fi-fo-rich-editor-merge-tag-btn"
                      >
                        <span data-type="mergeTag" data-id={tagId}>
                          {tagLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        {floating && !isBlocked ? (
          <FloatingPortal
            anchorRef={wrapperRef}
            anchorPoint={{ x: floating.left, y: floating.top }}
            placement="bottom-start"
            offset={0}
            className="fi-fo-rich-editor"
          >
            <div
              role="toolbar"
              aria-label="Rich text formatting"
              data-rich-editor-toolbar={floating.node}
              className="fi-fo-rich-editor-floating-toolbar fi-not-prose"
            >
              {(resolvedFloating[floating.node] ?? []).map((item, index) =>
                renderToolbarItem(item, `floating-${floating.node}-${index}`),
              )}
            </div>
          </FloatingPortal>
        ) : null}
        {actionModal}
      </div>
    </FieldWrapper>
  );
}
