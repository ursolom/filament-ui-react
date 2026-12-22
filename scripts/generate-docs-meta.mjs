#!/usr/bin/env node
/**
 * Regenerates src/docs/component-meta.ts from the real component
 * sources: description (leading JSDoc), props table (the exported
 * `<Name>Props` / `Schema<Name>Props` interface, with same-category
 * base interfaces merged in), destructured defaults, and the source
 * file. Nothing is invented: components whose props are not an
 * extractable interface are marked propsSource: 'none' and the docs
 * page says so instead of showing a fabricated table.
 *
 * Usage: node scripts/generate-docs-meta.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const dataText = readFileSync(join(ROOT, 'src/docs/components-data.ts'), 'utf8');
const components = [...dataText.matchAll(
  /\{\s*"name":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"category":\s*"([^"]+)"\s*\}/g,
)].map((m) => ({ name: m[1], slug: m[2], category: m[3] }));

/** All source files of a category: Map<relativePath, text>. */
function categoryFiles(category) {
  const dir = join(ROOT, 'src/components', category);
  const files = new Map();
  for (const entry of readdirSync(dir)) {
    if (/\.(ts|tsx)$/.test(entry)) {
      files.set(`src/components/${category}/${entry}`, readFileSync(join(dir, entry), 'utf8'));
    }
  }
  return files;
}

/** Brace-matched body starting at the first `{` at/after `from`. */
function braceBody(text, from) {
  const start = text.indexOf('{', from);
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return { body: text.slice(start + 1, i), end: i };
    }
  }
  return null;
}

/** Split on separators that sit at bracket depth 0. */
function splitTopLevel(text, separators) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if ('({[<'.includes(ch)) depth += 1;
    else if (')}]>' .includes(ch)) depth = Math.max(0, depth - 1);
    if (depth === 0 && separators.includes(ch)) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

const stripComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** Parse members of an interface/object type body. */
function parseMembers(body) {
  const clean = stripComments(body);
  const members = [];
  for (const raw of splitTopLevel(clean, [';', '\n'])) {
    const part = raw.trim();
    if (!part || part.startsWith('[')) continue;
    const match = part.match(/^(?:readonly\s+)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/);
    if (match) {
      members.push({
        name: match[1],
        required: !match[2],
        type: match[3].replace(/\s+/g, ' ').trim(),
      });
      continue;
    }
    const method = part.match(/^([A-Za-z_$][\w$]*)(\?)?\s*\(([\s\S]*)\)\s*:\s*([\s\S]+)$/);
    if (method) {
      members.push({
        name: method[1],
        required: !method[2],
        type: `(${method[3].replace(/\s+/g, ' ').trim()}) => ${method[4].replace(/\s+/g, ' ').trim()}`,
      });
    }
  }
  return members;
}

/**
 * Find an interface/type-alias declaration by name in the given files.
 * Returns { members, extendsNames, externalExtends } or null.
 */
function findTypeDecl(files, typeName, seen = new Set()) {
  if (seen.has(typeName)) return null;
  seen.add(typeName);
  // Exported declarations win over same-named local helper types in
  // other files (e.g. an internal SelectProps alias).
  const exportedPattern = new RegExp(
    `export\\s+(?:interface|type)\\s+${typeName}\\b`,
  );
  const orderedTexts = [...files.values()].sort(
    (a, b) => Number(exportedPattern.test(b)) - Number(exportedPattern.test(a)),
  );
  for (const text of orderedTexts) {
    const iface = new RegExp(
      `(?:export\\s+)?interface\\s+${typeName}\\b([^\\{]*)\\{`,
    ).exec(text);
    if (iface) {
      const { body } = braceBody(text, iface.index + iface[0].length - 1);
      const extendsClause = iface[1].match(/extends\s+([\s\S]+)$/);
      const extendsNames = extendsClause
        ? splitTopLevel(extendsClause[1], [',']).map((s) => s.trim()).filter(Boolean)
        : [];
      let members = [];
      const external = [];
      for (const ext of extendsNames) {
        const utility = ext.match(/^(Omit|Pick)<\s*([A-Za-z_$][\w$]*)[^,>]*,\s*([\s\S]+)>$/);
        if (utility) {
          const base = findTypeDecl(files, utility[2], new Set(seen));
          if (base) {
            const keys = [...utility[3].matchAll(/'([^']+)'/g)].map((m) => m[1]);
            members = [...members, ...base.members.filter((m) =>
              utility[1] === 'Omit' ? !keys.includes(m.name) : keys.includes(m.name))];
            continue;
          }
        }
        const baseName = ext.match(/^([A-Za-z_$][\w$]*)/)?.[1];
        const base = baseName && findTypeDecl(files, baseName, new Set(seen));
        if (base) members = [...members, ...base.members];
        else external.push(ext.replace(/\s+/g, ' '));
      }
      const own = parseMembers(body);
      const ownNames = new Set(own.map((m) => m.name));
      return {
        members: [...members.filter((m) => !ownNames.has(m.name)), ...own],
        externalExtends: external,
      };
    }
    const alias = new RegExp(`(?:export\\s+)?type\\s+${typeName}\\b[^=]*=\\s*`).exec(text);
    if (alias) {
      const rest = splitTopLevel(text.slice(alias.index + alias[0].length), [';'])[0].trim();
      if (rest.startsWith('{')) {
        const body = braceBody(rest, 0);
        if (body) return { members: parseMembers(body.body), externalExtends: [] };
      }
      // `type XProps = BaseProps & { ... }`, a union of variants,
      // Omit<Base, 'x'> / Pick<Base, 'x'>, or a plain alias.
      let members = [];
      const external = [];
      const merge = (incoming) => {
        for (const member of incoming) {
          const existing = members.find((m) => m.name === member.name);
          if (existing) existing.required = existing.required && member.required;
          else members.push({ ...member });
        }
      };
      for (const variant of splitTopLevel(rest, ['|'])) {
        const unwrapped = variant.trim().replace(/^\(|\)$/g, '');
        for (const part of splitTopLevel(unwrapped, ['&']).map((p) => p.trim())) {
          if (!part) continue;
          if (part.startsWith('{')) {
            const partBody = braceBody(part, 0);
            if (partBody) merge(parseMembers(partBody.body));
            continue;
          }
          const utility = part.match(/^(Omit|Pick)<\s*([A-Za-z_$][\w$]*)[^,>]*,\s*([\s\S]+)>$/);
          if (utility) {
            const base = findTypeDecl(files, utility[2], new Set(seen));
            if (base) {
              const keys = [...utility[3].matchAll(/'([^']+)'/g)].map((m) => m[1]);
              merge(base.members.filter((m) =>
                utility[1] === 'Omit' ? !keys.includes(m.name) : keys.includes(m.name)));
              continue;
            }
          }
          const baseName = part.match(/^([A-Za-z_$][\w$]*)/)?.[1];
          const base = baseName && findTypeDecl(files, baseName, new Set(seen));
          if (base) merge(base.members);
          else external.push(part.replace(/\s+/g, ' '));
        }
      }
      if (members.length || external.length) return { members, externalExtends: external };
    }
  }
  return null;
}

/** File that defines (or re-exports) the component. */
function definitionFile(files, category, name) {
  for (const [path, text] of files) {
    if (new RegExp(`export\\s+(?:function|const|class)\\s+${name}\\b`).test(text)) {
      return { path, text };
    }
  }
  const barrel = files.get(`src/components/${category}/index.ts`) ?? '';
  const reexport = new RegExp(
    `export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*'\\./([A-Za-z0-9_-]+)'`,
  ).exec(barrel);
  if (reexport) {
    for (const ext of ['tsx', 'ts']) {
      const path = `src/components/${category}/${reexport[1]}.${ext}`;
      if (files.has(path)) return { path, text: files.get(path) };
    }
  }
  // Alias defined without `export` on the declaration line.
  for (const [path, text] of files) {
    if (new RegExp(`(?:^|\\n)(?:const|function)\\s+${name}\\b`).test(text)) {
      return { path, text };
    }
  }
  return null;
}

/** Destructured defaults from `function Name({ a = 1, ... }: Props)`. */
function destructuredDefaults(text, name) {
  const fn = new RegExp(`function\\s+${name}\\s*\\(\\s*\\{`).exec(text);
  if (!fn) return {};
  const { body } = braceBody(text, fn.index + fn[0].length - 1);
  const defaults = {};
  for (const part of splitTopLevel(stripComments(body), [','])) {
    const match = part.trim().match(/^([A-Za-z_$][\w$]*)(?:\s*:\s*[A-Za-z_$][\w$]*)?\s*=\s*([\s\S]+)$/);
    if (match) defaults[match[1]] = match[2].replace(/\s+/g, ' ').trim();
  }
  return defaults;
}

const NOISE_LINE =
  /(@license|SPDX|Source:|Citations?:|TODO|VERIFIED|UNVERIFIED|INFERRED|\.blade\.php|\.md\b|packages\/|^[A-Z]+-\d|^Target:|^§|spec\b.*\bmd\b)/i;

/** First meaningful prose paragraph from a JSDoc block. */
function cleanDocBlock(block) {
  const lines = block
    .replace(/^\/\*\*?/, '')
    .replace(/\*\/$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, '').trim())
    .filter((line) => line && !NOISE_LINE.test(line) && !line.startsWith('- ') && !/Tokens only|zero hard-coded|Icons via/.test(line));
  if (!lines.length) return '';
  // Drop a leading "Name — SPEC-CODE" title line.
  if (/^[A-Za-z][\w ]*\s*[—–-]\s*[A-Z]/.test(lines[0]) && lines.length > 1) lines.shift();
  const paragraph = [];
  for (const line of lines) {
    if (line.endsWith(':') && paragraph.length) break;
    paragraph.push(line);
    if (paragraph.join(' ').length > 200) break;
  }
  let text = paragraph.join(' ').replace(/\s+/g, ' ').trim()
    .replace(/\s*\(?\b[A-Z]{2,}(-\d+)+\b\)?/g, '')
    .replace(/\s*§\d+/g, '')
    .replace(/^([A-Za-z][\w &]*?)\s*[—–-]\s*(?=[A-Z][a-z])/, '')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
  // A bare title line is not a description.
  if (text.length < 70 && !/[.!?]$/.test(text)) return '';
  if (text.length < 45) return '';
  // Sentence fragments lifted from implementation notes read worse
  // than the honest category summary.
  if (/^[a-z]/.test(text) || /\.php\b/.test(text)) return '';
  text = text.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ');
  if (text.length > 280) {
    const cut = text.lastIndexOf('. ', 280);
    text = cut > 80 ? text.slice(0, cut + 1) : `${text.slice(0, 277)}…`;
  }
  return text;
}

function descriptionFromSource(text, name) {
  if (!text) return '';
  const blocks = [...text.matchAll(/(?:^|\n)(\/\*\*[\s\S]*?\*\/)/g)]
    .map((m) => ({ 0: m[1], index: m.index + m[0].indexOf(m[1]) }));
  // Prefer the block directly above the component / its props type.
  for (const block of blocks) {
    const after = text.slice(block.index + block[0].length, block.index + block[0].length + 160);
    if (new RegExp(`^\\s*export\\s+(?:function|const|interface|type)\\s+(?:Schema)?${name}\\b`).test(after)) {
      const cleaned = cleanDocBlock(block[0]);
      if (cleaned.length >= 30) return cleaned;
    }
  }
  for (const block of blocks) {
    const cleaned = cleanDocBlock(block[0]);
    if (cleaned.length >= 40 && !/barrel|inventory|complete \(/i.test(cleaned)) return cleaned;
  }
  return '';
}


/** Props type named in the component signature, or an inline object type. */
function signatureProps(files, text, name) {
  if (!text) return null;
  const fn = new RegExp(`(?:function\\s+${name}\\b|const\\s+${name}\\s*=)`).exec(text);
  if (!fn) return null;
  const slice = text.slice(fn.index, fn.index + 3000);
  const inline = slice.match(/\}\s*:\s*\{/);
  const named = slice.match(/:\s*([A-Za-z_$][\w$]*(?:Props|Def))\b/);
  if (named && (!inline || named.index < inline.index)) {
    return findTypeDecl(files, named[1]);
  }
  if (inline) {
    const body = braceBody(slice, inline.index + inline[0].length - 1);
    if (body) return { members: parseMembers(body.body), externalExtends: [] };
  }
  return named ? findTypeDecl(files, named[1]) : null;
}

const humanize = (name) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');

const CATEGORY_FALLBACK = {
  actions: (n) => `${n} action surface from the Filament actions system, rendered with the production button, modal and confirmation behaviour.`,
  forms: (n) => `${n} form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.`,
  infolists: (n) => `${n} read-only infolist entry for view pages, composed inside an Infolist schema.`,
  navigation: (n) => `${n} navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).`,
  notifications: (n) => `${n} from the Filament notifications system (toasts and database notifications).`,
  panels: (n) => `${n} panel surface from the Filament panel system (pages, shell and record screens).`,
  primitives: (n) => `${n} UI primitive from the Filament support components, themed entirely by design tokens.`,
  schemas: (n) => `${n} schema layout component for composing forms, infolists and page content.`,
  tables: (n) => `${n} from the Filament table engine (columns, filters, grouping and bulk actions).`,
  widgets: (n) => `${n} dashboard widget from the Filament widgets system.`,
};

const meta = {};
const stats = { sourceDesc: 0, fallbackDesc: 0, withProps: 0, noProps: [] };

const ALL_CATEGORIES = [...new Set(components.map((c) => c.category))];
for (const component of components) {
  // Own category first (name collisions resolve locally), then the
  // rest so cross-category bases (TableWidget extends DataTableProps)
  // still resolve.
  const files = new Map([
    ...categoryFiles(component.category),
    ...ALL_CATEGORIES.filter((c) => c !== component.category)
      .flatMap((c) => [...categoryFiles(c)]),
  ]);
  const def = definitionFile(files, component.category, component.name);
  const candidates = [
    `${component.name}Props`,
    `Schema${component.name}Props`,
    `${component.name}ComponentProps`,
  ];
  let decl = null;
  for (const candidate of candidates) {
    decl = findTypeDecl(files, candidate);
    if (decl && decl.members.length) break;
  }
  if (!decl || !decl.members.length) {
    decl = signatureProps(files, def?.text, component.name) ?? decl;
  }
  if ((!decl || !decl.members.length) && def) {
    const aliasOf = new RegExp(`const\\s+${component.name}\\s*=\\s*([A-Za-z_$][\\w$]*)\\s*;`).exec(def.text);
    if (aliasOf) decl = findTypeDecl(files, `${aliasOf[1]}Props`) ?? decl;
  }
  const defaults = def ? destructuredDefaults(def.text, component.name) : {};
  const props = (decl?.members ?? []).map((member) => ({
    ...member,
    ...(defaults[member.name] !== undefined ? { default: defaults[member.name] } : {}),
  }));
  const sourceDescription = def ? descriptionFromSource(def.text, component.name) : '';
  const description =
    sourceDescription || CATEGORY_FALLBACK[component.category](humanize(component.name));
  if (sourceDescription) stats.sourceDesc += 1;
  else stats.fallbackDesc += 1;
  if (props.length) stats.withProps += 1;
  else stats.noProps.push(component.slug);

  meta[component.slug] = {
    description,
    descriptionSource: sourceDescription ? 'source' : 'category',
    source: def?.path ?? `src/components/${component.category}/index.ts`,
    props,
    propsSource: props.length ? 'extracted' : 'none',
    ...(decl?.externalExtends?.length
      ? { propsNote: `Also accepts ${decl.externalExtends.join(', ')}.` }
      : {}),
  };
}

const output = `/**
 * Generated by scripts/generate-docs-meta.mjs — do not edit by hand.
 * Descriptions come from each component's own JSDoc (descriptionSource
 * 'source') or, where the source has no prose, a category summary
 * ('category'). Props are extracted from the exported props interface
 * in the component source; propsSource 'none' means no extractable
 * interface exists and the docs page says so rather than inventing one.
 */

export interface DocProp {
  name: string;
  type: string;
  required: boolean;
  default?: string;
}

export interface ComponentMeta {
  description: string;
  descriptionSource: 'source' | 'category';
  source: string;
  props: DocProp[];
  propsSource: 'extracted' | 'none';
  propsNote?: string;
}

export const COMPONENT_META: Record<string, ComponentMeta> = ${JSON.stringify(meta, null, 1)};
`;

writeFileSync(join(ROOT, 'src/docs/component-meta.ts'), output);
console.log(
  `components=${components.length} sourceDesc=${stats.sourceDesc} ` +
    `fallbackDesc=${stats.fallbackDesc} withProps=${stats.withProps} ` +
    `noProps=${stats.noProps.length} [${stats.noProps.join(', ')}]`,
);
