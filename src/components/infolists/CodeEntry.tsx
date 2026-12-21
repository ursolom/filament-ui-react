/**
 * CodeEntry — INFO-006
 *
 * Pinned source:
 * - packages/infolists/src/Components/CodeEntry.php
 * - packages/infolists/resources/css/components/code.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-code -> pre block, overflow-x-auto (long lines scroll horizontally, no wrap).
 * - Block: rounded-lg (8px) px-4 py-3 (16/12px) shadow-sm ring-1 gray-950/10 dark white/20.
 * - Dark theme overrides via CSS vars / dark tokens (no re-highlight).
 * - Copyable wrapper variant (cursor-pointer + focus-visible ring).
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact monospace font size from Phiki highlighter output (§5).
 * - Spec §10 suggests a client highlighter (e.g. Shiki) matching Phiki output; no unpinned
 *   package is installed. Lightweight safe React-element tokenizer used for JSON/JS/TS/SQL/etc.
 *   with zero dangerouslySetInnerHTML.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { Icon } from '../primitives/Icon';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import { copyEntryText, isEmptyEntryValue, type BaseEntryProps } from './types';

export interface CodeEntryProps extends BaseEntryProps {
  /** Code string, array, or object (objects/arrays JSON-encoded cleanly) */
  code: string | number | boolean | object | null | undefined;
  /** Grammar / language label (e.g. 'json', 'javascript', 'php', 'sql') */
  language?: string;
  /** JSON indentation spaces when encoding objects/arrays (default 2) */
  jsonSpaces?: number;
  /** Enable click-to-copy (cursor-pointer + focus-visible ring) */
  copyable?: boolean;
  /** Copy feedback text (default 'Copied') */
  copyMessage?: string;
  /** Show language badge header above code block */
  showLanguageBadge?: boolean;
}

function highlightJsonLine(line: string, lineIdx: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /("(?:\\.|[^"\\])*")(\s*:)?|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > last) {
      nodes.push(line.slice(last, match.index));
    }
    const key = `${lineIdx}-${idx++}`;
    if (match[1] !== undefined) {
      if (match[2] !== undefined) {
        nodes.push(
          <span key={key}>
            <span className="fi-in-code-tok-key">{match[1]}</span>
            <span className="fi-in-code-tok-punct">{match[2]}</span>
          </span>
        );
      } else {
        nodes.push(
          <span key={key} className="fi-in-code-tok-str">
            {match[1]}
          </span>
        );
      }
    } else if (match[3] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-bool">
          {match[3]}
        </span>
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-num">
          {match[4]}
        </span>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-punct">
          {match[5]}
        </span>
      );
    }
    last = match.index + match[0].length;
  }

  if (last < line.length) {
    nodes.push(line.slice(last));
  }
  return nodes;
}

function highlightGenericLine(line: string, lineIdx: number): ReactNode[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) {
    return [
      <span key={`${lineIdx}-c`} className="fi-in-code-tok-comment">
        {line}
      </span>,
    ];
  }
  const nodes: ReactNode[] = [];
  const pattern = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:const|let|var|function|return|export|import|from|if|else|true|false|null|undefined|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|ORDER|BY|LIMIT|php|public|class|new)\b)|(\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > last) {
      nodes.push(line.slice(last, match.index));
    }
    const key = `${lineIdx}-${idx++}`;
    if (match[1] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-str">
          {match[1]}
        </span>
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-key">
          {match[2]}
        </span>
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <span key={key} className="fi-in-code-tok-num">
          {match[3]}
        </span>
      );
    }
    last = match.index + match[0].length;
  }

  if (last < line.length) {
    nodes.push(line.slice(last));
  }
  return nodes;
}

export function CodeEntry({
  code,
  language,
  jsonSpaces = 2,
  copyable = false,
  copyMessage = 'Copied',
  showLanguageBadge = true,
  placeholder = '—',
  ...shellProps
}: CodeEntryProps) {
  const [copied, setCopied] = useState(false);

  const formattedCode = useMemo(() => {
    if (code === null || code === undefined) return '';
    if (typeof code === 'string') return code;
    if (typeof code === 'object') {
      try {
        return JSON.stringify(code, null, jsonSpaces);
      } catch {
        return String(code);
      }
    }
    return String(code);
  }, [code, jsonSpaces]);

  const highlightedLines = useMemo(() => {
    if (!formattedCode) return [];
    const lines = formattedCode.split('\n');
    const isJson = language?.toLowerCase() === 'json';
    return lines.map((line, idx) => (isJson ? highlightJsonLine(line, idx) : highlightGenericLine(line, idx)));
  }, [formattedCode, language]);

  if (isEmptyEntryValue(formattedCode)) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const handleCopy = async () => {
    const ok = await copyEntryText(formattedCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const preContent = (
    <pre>
      <code>
        {highlightedLines.map((tokens, idx) => (
          <span key={idx}>
            {tokens}
            {idx < highlightedLines.length - 1 ? '\n' : ''}
          </span>
        ))}
      </code>
    </pre>
  );

  return (
    <EntryShell {...shellProps}>
      <div className="fi-in-code">
        {(language && showLanguageBadge) || copied || copyable ? (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div>
              {language && showLanguageBadge && (
                <Badge color="gray" size="sm">
                  {language}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {copied && (
                <span className="fi-in-copy-feedback" role="status" aria-live="polite">
                  <Icon name="check" size="xs" />
                  {copyMessage}
                </span>
              )}
              {copyable && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="fi-copyable inline-flex items-center gap-1 border-0 bg-transparent px-1.5 py-0.5 text-xs font-medium text-gray-600 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white"
                  title="Copy code"
                >
                  <Icon name="o-clipboard-document" size="xs" />
                  Copy
                </button>
              )}
            </div>
          </div>
        ) : null}

        {copyable ? (
          <button
            type="button"
            onClick={handleCopy}
            className="fi-in-code-block fi-copyable block border-0 text-start"
            title="Click to copy code"
          >
            {preContent}
          </button>
        ) : (
          <div className="fi-in-code-block">{preContent}</div>
        )}
      </div>
    </EntryShell>
  );
}
