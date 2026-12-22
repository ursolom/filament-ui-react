/**
 * Regression tests for the resource data bugs:
 * - navigating between resources rendered the previous resource's
 *   rows under the new columns (Customers showed product names,
 *   Employees/Orders/Posts em-dashes, Projects department names);
 * - grouped row-dropdown Edit/View were dead (href dropped);
 * - duplicate Edit in the project view header;
 * - product/post thumbnails pointed at nonexistent local paths.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ALL_RESOURCES } from '../src/demo/panels/admin/resources';
import { DemoRoot } from '../src/demo/DemoRoot';
import { setSimulatedLatencyMs } from '../src/demo/lib/latency';
import type { DemoCtx, DemoRecord } from '../src/demo/types';
import type { ColumnDef } from '../src/components/tables/types';
import { applyMigrations } from '../src/state/migrations';
import { buildSeedState } from '../src/demo/lib/seed';

setSimulatedLatencyMs(0);

function leafColumns(
  columns: ColumnDef<DemoRecord>[],
): ColumnDef<DemoRecord>[] {
  return columns.flatMap((column) =>
    column.columns?.length ? leafColumns(column.columns) : [column],
  );
}

function seedCtx(): DemoCtx {
  const state = buildSeedState('demo');
  const all = (collection: never, includeTrashed = false) =>
    Object.values(state.entities[collection]).filter(
      (record) =>
        includeTrashed ||
        !(record as { deletedAt?: string | null }).deletedAt,
    ) as unknown as DemoRecord[];
  const get = (collection: never, id: unknown) =>
    id
      ? ((state.entities[collection] as Record<string, DemoRecord>)[
          String(id)
        ] ?? null)
      : null;
  return {
    state,
    all,
    get,
    rel: (collection: never, id: unknown, field = 'name') => {
      const record = get(collection, id);
      return record ? String(record[field] ?? '') : '';
    },
    navigate: () => undefined,
    toast: () => undefined,
    notifyDb: () => undefined,
    store: {},
  } as unknown as DemoCtx;
}

describe('all 15 resources list columns', () => {
  it('every column resolves real seeded values for most rows', () => {
    const ctx = seedCtx();
    expect(ALL_RESOURCES).toHaveLength(15);
    for (const def of ALL_RESOURCES) {
      const rows = ctx.all(def.collection, true);
      expect(rows.length, def.label).toBeGreaterThan(0);
      for (const column of leafColumns(def.columns(ctx))) {
        const values = rows.map((row) =>
          column.getState ? column.getState(row) : row[column.name],
        );
        const filled = values.filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== '' &&
            !(Array.isArray(value) && value.length === 0),
        ).length;
        // Legitimately sparse columns (parent, approver, optional
        // project/task/assignee, draft submitted-at) still fill for
        // a substantial share; a wrong field mapping fills for none.
        expect(
          filled / rows.length,
          `${def.label}.${column.name}`,
        ).toBeGreaterThan(0.4);
      }
    }
  });

  it('seeded product/post images are deterministic picsum URLs', () => {
    const state = buildSeedState('demo');
    for (const product of Object.values(state.entities.products)) {
      expect(product.images[0]).toBe(
        `https://picsum.photos/seed/${product.id}/80/80`,
      );
    }
    for (const post of Object.values(state.entities.posts)) {
      expect(post.image).toBe(
        `https://picsum.photos/seed/${post.id}/80/80`,
      );
    }
  });

  it('v1 -> v2 migration rewrites legacy placeholder image paths', () => {
    const result = applyMigrations({
      schemaVersion: 1,
      entities: {
        products: {
          product_1: {
            id: 'product_1',
            images: ['/images/products/wireless-headphones.jpg'],
          },
          product_2: {
            id: 'product_2',
            images: ['https://example.com/custom.jpg'],
          },
        },
        posts: {
          post_1: { id: 'post_1', image: '/images/posts/hello.jpg' },
        },
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.envelope.schemaVersion).toBe(2);
    expect(result.envelope.entities.products.product_1.images[0]).toBe(
      'https://picsum.photos/seed/product_1/80/80',
    );
    expect(result.envelope.entities.products.product_2.images[0]).toBe(
      'https://example.com/custom.jpg',
    );
    expect(result.envelope.entities.posts.post_1.image).toBe(
      'https://picsum.photos/seed/post_1/80/80',
    );
  });
});

describe('resource navigation data isolation', () => {
  it('Products -> Customers -> Employees -> Orders -> Posts -> Projects shows each resource rows', async () => {
    const navigate = vi.fn();
    const { rerender } = render(
      <DemoRoot pathname="/admin/shop/products" navigate={navigate} />,
    );
    await waitFor(() =>
      expect(screen.getAllByRole('row').length).toBeGreaterThan(2),
    );
    expect(document.body.textContent).toContain('Air Purifier');
    // Product thumbnails are real seeded images.
    const thumb = document.querySelector<HTMLImageElement>(
      'img[src^="https://picsum.photos/seed/product_"]',
    );
    expect(thumb?.getAttribute('src')).toMatch(
      /^https:\/\/picsum\.photos\/seed\/product_\d+\/80\/80$/,
    );
    // List breadcrumb: Products > List.
    const crumbs = screen.getByRole('navigation', { name: /breadcrumbs/i });
    expect(crumbs.textContent).toContain('Products');
    expect(crumbs.textContent).toContain('List');

    rerender(
      <DemoRoot pathname="/admin/shop/customers" navigate={navigate} />,
    );
    await waitFor(() =>
      expect(document.body.textContent).toContain('@example.com'),
    );
    expect(document.body.textContent).not.toContain('Air Purifier');
    expect(document.body.textContent).toContain('Showing 1 to 10 of 60');

    rerender(
      <DemoRoot pathname="/admin/hr/employees" navigate={navigate} />,
    );
    await waitFor(() =>
      expect(document.body.textContent).toContain('Department'),
    );
    expect(document.body.textContent).not.toContain('Department name');
    expect(document.body.textContent).not.toContain('Air Purifier');
    // Hire date in official "Dec 22, 2026" format.
    expect(document.body.textContent).toMatch(
      /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}/,
    );

    rerender(<DemoRoot pathname="/admin/shop/orders" navigate={navigate} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('ORD-'),
    );
    expect(document.body.textContent).toContain('Showing 1 to 10 of 80');

    rerender(<DemoRoot pathname="/admin/blog/posts" navigate={navigate} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('Getting Started'),
    );
    expect(document.body.textContent).toContain('Showing 1 to 10 of 24');

    rerender(<DemoRoot pathname="/admin/projects" navigate={navigate} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('Website Redesign'),
    );
    expect(document.body.textContent).toContain('Showing 1 to 10 of 12');
  });

  it('edit header shows the record name with Products > Edit breadcrumb', async () => {
    render(
      <DemoRoot
        pathname="/admin/shop/products/product_1/edit"
        navigate={vi.fn()}
      />,
    );
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Edit Wireless Headphones',
      }),
    ).toBeInTheDocument();
    const crumbs = screen.getByRole('navigation', { name: /breadcrumbs/i });
    expect(crumbs.textContent).toContain('Products');
    expect(crumbs.textContent).toContain('Edit');
  });
});

describe('row dropdown navigation', () => {
  it.each([
    ['/admin/shop/products', /\/admin\/shop\/products\/product_\d+\/edit$/],
    ['/admin/shop/orders', /\/admin\/shop\/orders\/order_\d+\/edit$/],
  ])('Edit in the row dropdown on %s is a working link', async (path, href) => {
    render(<DemoRoot pathname={path} navigate={vi.fn()} />);
    const triggers = await screen.findAllByRole('button', {
      name: /^actions$/i,
    });
    await userEvent.click(triggers[0]);
    const edit = await screen.findByRole('menuitem', { name: /^edit$/i });
    expect(edit.tagName).toBe('A');
    expect(edit.getAttribute('href')).toMatch(href);
  });

  it('View and Edit in the Posts row dropdown are working links', async () => {
    render(<DemoRoot pathname="/admin/blog/posts" navigate={vi.fn()} />);
    const triggers = await screen.findAllByRole('button', {
      name: /^actions$/i,
    });
    await userEvent.click(triggers[0]);
    const view = await screen.findByRole('menuitem', { name: /^view$/i });
    expect(view.getAttribute('href')).toMatch(
      /^\/admin\/blog\/posts\/post_\d+$/,
    );
    const edit = screen.getByRole('menuitem', { name: /^edit$/i });
    expect(edit.getAttribute('href')).toMatch(
      /^\/admin\/blog\/posts\/post_\d+\/edit$/,
    );
  });

  it('project view header has exactly one Edit action', async () => {
    render(
      <DemoRoot pathname="/admin/projects/project_1" navigate={vi.fn()} />,
    );
    await screen.findByRole('heading', { level: 1 });
    const header = document.querySelector('.fi-page-header');
    expect(header).not.toBeNull();
    const edits = within(header as HTMLElement).getAllByRole('link', {
      name: /^edit$/i,
    });
    expect(edits).toHaveLength(1);
    expect(edits[0].getAttribute('href')).toBe(
      '/admin/projects/project_1/edit',
    );
  });
});

describe('product thumbnail fallback', () => {
  it('renders a fallback tile when the image fails to load', async () => {
    render(
      <DemoRoot pathname="/admin/shop/products" navigate={vi.fn()} />,
    );
    const thumb = await waitFor(() => {
      const img = document.querySelector<HTMLImageElement>(
        'img[src^="https://picsum.photos/seed/product_"]',
      );
      expect(img).not.toBeNull();
      return img as HTMLImageElement;
    });
    fireEvent.error(thumb);
    await waitFor(() =>
      expect(
        document.querySelector('.fi-ta-image-fallback'),
      ).not.toBeNull(),
    );
  });
});
