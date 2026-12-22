import type { ReactNode } from 'react';
import { CopyButton } from './ui-client';

/**
 * Lightweight own tokenizer for tsx/bash snippets — no highlighting
 * dependency. It only needs to distinguish comments, strings,
 * keywords, JSX tags/components, props and numbers well enough for
 * documentation code samples.
 */
const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|const|let|var|function|return|new|type|interface|extends|async|await|if|else|for|of|in|default|true|false|null|undefined)\b|(<\/?[A-Za-z][\w.]*|\/?>)|\b([A-Z][A-Za-z0-9]*)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$-]*)(?==)/g;

const TOKEN_CLASSES = [
  'tok-comment',
  'tok-string',
  'tok-keyword',
  'tok-tag',
  'tok-component',
  'tok-number',
  'tok-prop',
];

export function highlight(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  for (const match of code.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(code.slice(lastIndex, index));
    const group = match.slice(1).findIndex((g) => g !== undefined);
    nodes.push(
      <span key={key++} className={TOKEN_CLASSES[group]}>
        {match[0]}
      </span>,
    );
    lastIndex = index + match[0].length;
  }
  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));
  return nodes;
}

export function CodeBlock({
  code,
  title,
  language = 'tsx',
}: {
  code: string;
  title?: string;
  language?: string;
}) {
  return (
    <div className="docs-code" data-language={language}>
      {title ? <div className="docs-code-title">{title}</div> : null}
      <CopyButton text={code} />
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}
