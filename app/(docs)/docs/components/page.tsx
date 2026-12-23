import type { Metadata } from 'next';
import { COMPONENT_DOCS } from '../../../../src/docs/components-data';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  subgroupsInCategory,
} from '../../../../src/docs/nav';
import { ComponentsFilter, DocsToc } from '../../../../src/docs/ui-client';
import { PrevNext } from '../../../../src/docs/page-parts';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Components',
  description: `All ${COMPONENT_DOCS.length} filament-ui-react components with live previews, installation, usage and props.`,
};

export default function ComponentsIndex() {
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    description: CATEGORY_DESCRIPTIONS[category],
    subgroups: subgroupsInCategory(category).map((subgroup) => ({
      label: subgroup.label,
      items: subgroup.items.map((c) => ({ name: c.name, slug: c.slug })),
    })),
  }));

  return (
    <div className="docs-page docs-page-wide">
      <article className="docs-article">
        <p className="docs-eyebrow">Components</p>
        <h1 className="docs-title">Components</h1>
        <p className="docs-lede">
          {COMPONENT_DOCS.length} components across {CATEGORY_ORDER.length}{' '}
          categories, grouped the same way as the sidebar. Every page
          has multiple live examples, the code behind them, installation
          commands, usage, state/API integration and a feature matrix
          generated from the TypeScript source.
        </p>
        <ComponentsFilter groups={groups} />
        <PrevNext href="/docs/components" />
      </article>
      <DocsToc
        items={CATEGORY_ORDER.map((category) => ({
          id: category,
          label: CATEGORY_LABELS[category],
        }))}
      />
    </div>
  );
}
