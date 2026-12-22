import Link from 'next/link';
import { CodeBlock } from './CodeBlock';
import { InstallTabs } from './ui-client';
import { PACKAGE_MANAGERS, installCommand } from './install';
import { prevNext } from './nav';
import type { ComponentMeta } from './component-meta';

/** Installation tabs (npm/bun/pnpm/yarn) with highlighted commands. */
export function InstallSection({
  importLine,
  cliName,
}: {
  importLine?: string;
  /** Component slug or category for the shadcn-style CLI alternative */
  cliName?: string;
}) {
  return (
    <>
      <p>
        Install the package (tree-shakeable per-component subpaths), or
        copy only this component&apos;s source into your project with the
        CLI — see <a href="/docs/cli">CLI</a>.
      </p>
      <InstallTabs
        blocks={PACKAGE_MANAGERS.map((manager) => (
          <CodeBlock
            key={manager.id}
            code={installCommand(manager.id)}
            language="bash"
          />
        ))}
      />
      {importLine ? (
        <>
          <p>
            Then import the component from its category subpath (the whole
            library is also available from the package root):
          </p>
          <CodeBlock code={importLine} title="import" />
        </>
      ) : null}
      {cliName ? (
        <>
          <p>Or copy only this component and its dependencies:</p>
          <CodeBlock
            code={`npx filament-ui-react add ${cliName}`}
            title="terminal"
            language="bash"
          />
        </>
      ) : null}
    </>
  );
}

export function PrevNext({ href }: { href: string }) {
  const { prev, next } = prevNext(href);
  if (!prev && !next) return null;
  return (
    <nav className="docs-prevnext" aria-label="Pagination">
      {prev ? (
        <Link href={prev.href}>
          <span className="docs-prevnext-label">← Previous · {prev.group}</span>
          <span className="docs-prevnext-title">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className="docs-prevnext-next">
          <span className="docs-prevnext-label">Next · {next.group} →</span>
          <span className="docs-prevnext-title">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}

const REQUIRED_VALUES: Record<string, string> = {
  name: 'name="example"',
  label: 'label="Example"',
  heading: 'heading="Example"',
  title: 'title="Example"',
  value: 'value={value}',
  checked: 'checked={checked}',
  onChange: 'onChange={setValue}',
  onClose: 'onClose={() => setOpen(false)}',
  open: 'open={open}',
  options: 'options={options}',
  items: 'items={items}',
  records: 'records={records}',
  columns: 'columns={columns}',
  filters: 'filters={filters}',
  state: 'state={state}',
  def: 'def={definition}',
  record: 'record={record}',
  selectedIds: 'selectedIds={selectedIds}',
  data: 'data={data}',
  stats: 'stats={stats}',
  types: 'types={types}',
  blocks: 'blocks={blocks}',
  steps: 'steps={steps}',
  managers: 'managers={managers}',
  jobs: 'jobs={jobs}',
  table: 'table={{ records, columns }}',
  relationship: 'relationship="comments"',
  parent: 'parent={record}',
  config: 'config={panelConfig}',
  cluster: 'cluster={clusterConfig}',
  current: 'current={tenant}',
  tenants: 'tenants={tenants}',
  user: 'user={user}',
  code: 'code={payload}',
  src: 'src="/avatar.jpg"',
  alt: 'alt="Avatar"',
  icon: 'icon="o-home"',
  content: 'content="Example"',
  trigger: 'trigger={<Button>Open</Button>}',
  page: 'page={page}',
  pageCount: 'pageCount={12}',
  onPageChange: 'onPageChange={setPage}',
  min: 'min={0}',
  max: 'max={100}',
  createItem: 'createItem={createItem}',
  renderItem: 'renderItem={renderItem}',
  renderer: 'renderer={Renderer}',
  component: 'component={MountedComponent}',
  hooks: 'hooks={hooks}',
  schemas: 'schemas={schemas}',
  views: 'views={views}',
  anchorRef: 'anchorRef={anchorRef}',
  id: 'id="example"',
};

/** Minimal honest usage snippet built from the real required props. */
export function usageCode(
  name: string,
  category: string,
  meta: ComponentMeta | undefined,
): string {
  const required = (meta?.props ?? []).filter((p) => p.required);
  const attrs = required
    .filter((p) => p.name !== 'children')
    .map((p) => REQUIRED_VALUES[p.name] ?? `${p.name}={${p.name}}`);
  const hasChildren = required.some((p) => p.name === 'children');
  const importLine = `import { ${name} } from 'filament-ui-react/components/${category}';`;
  if (!attrs.length && !hasChildren) {
    return `${importLine}\n\nexport function Example() {\n  return <${name} />;\n}`;
  }
  const attrText = attrs.length ? `\n    ${attrs.join('\n    ')}` : '';
  if (hasChildren) {
    return `${importLine}\n\nexport function Example() {\n  return (\n    <${name}${attrText}>\n      Example content\n    </${name}>\n  );\n}`;
  }
  return `${importLine}\n\nexport function Example() {\n  return <${name}${attrText} />;\n}`;
}
