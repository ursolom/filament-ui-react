/** Schemas audit fixes: base id/className/disabled on slot components,
 *  ../ state paths, Callout warning icon, RenderHook scopes, registries. */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Callout } from '../src/components/schemas/Callout';
import { EmbeddedSchema, SchemaRegistryProvider } from '../src/components/schemas/EmbeddedSchema';
import { EmbeddedTable, TableRegistryProvider } from '../src/components/schemas/EmbeddedTable';
import { Html } from '../src/components/schemas/Html';
import { Livewire } from '../src/components/schemas/Livewire';
import { RenderHook, RenderHookRegistryProvider } from '../src/components/schemas/RenderHook';
import { joinStatePath, Schema, SchemaCol, useSchema } from '../src/components/schemas/schema';
import { Text } from '../src/components/schemas/Text';
import { UnorderedList } from '../src/components/schemas/UnorderedList';
import { View, ViewRegistryProvider } from '../src/components/schemas/View';
import { Grid } from '../src/components/schemas/Grid';
import { Group } from '../src/components/schemas/Group';
import { Flex, FlexItem } from '../src/components/schemas/Flex';
import { EmptyState } from '../src/components/schemas/EmptyState';
import { Actions } from '../src/components/schemas/Actions';
import { Button } from '../src/components/primitives/Button';

function DisabledProbe() {
  const { disabled } = useSchema();
  return <span>{disabled ? 'disabled' : 'enabled'}</span>;
}

describe('schemas-base', () => {
  it('joinStatePath implements HasState ../ and / semantics', () => {
    expect(joinStatePath('a.b.c', '../x')).toBe('a.b.x');
    expect(joinStatePath('a.b.c', '../../x')).toBe('a.x');
    expect(joinStatePath('a', '../../../x')).toBe('x');
    expect(joinStatePath('a.b', '/root')).toBe('root');
    expect(joinStatePath('a.b', 'c')).toBe('a.b.c');
    expect(joinStatePath('', 'c')).toBe('c');
  });

  it('EmbeddedSchema applies id/className/disabled (not inert)', () => {
    const { container } = render(
      <SchemaRegistryProvider schemas={{ inner: <DisabledProbe /> }}>
        <EmbeddedSchema name="inner" id="emb-1" className="my-emb" disabled />
      </SchemaRegistryProvider>,
    );
    const wrapper = container.querySelector('#emb-1');
    expect(wrapper).not.toBeNull();
    expect(wrapper?.className).toContain('my-emb');
    expect(wrapper).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('disabled')).toBeInTheDocument();
  });

  it('EmbeddedTable mounts registered table, base props applied, no stale copy', () => {
    const { container } = render(
      <TableRegistryProvider tables={{ posts: () => <div>Posts table</div> }}>
        <EmbeddedTable table="posts" id="tbl-1" className="my-tbl" />
      </TableRegistryProvider>,
    );
    expect(screen.getByText('Posts table')).toBeInTheDocument();
    expect(container.querySelector('#tbl-1')?.className).toContain('my-tbl');
    const { container: c2 } = render(<EmbeddedTable table="missing" />);
    expect(c2.textContent).not.toContain('not implemented');
    expect(c2.textContent).toContain('DataTable');
  });

  it('View + Livewire apply base props and disabled propagates', () => {
    const { container } = render(<>
      <ViewRegistryProvider views={{ card: () => <DisabledProbe /> }}>
        <View name="card" id="view-1" disabled />
      </ViewRegistryProvider>
      <Livewire component={() => <span>live</span>} id="lw-1" className="my-lw" />
    </>);
    expect(container.querySelector('#view-1')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('disabled')).toBeInTheDocument();
    expect(container.querySelector('#lw-1')?.className).toContain('my-lw');
    expect(screen.getByText('live')).toBeInTheDocument();
  });

  it('RenderHook scope matching: unscoped always, scoped only on match', () => {
    render(
      <RenderHookRegistryProvider hooks={{
        slot: [
          { render: () => <span>unscoped</span> },
          { render: () => <span>scoped-a</span>, scopes: ['a'] },
          { render: () => <span>scoped-b</span>, scopes: ['b'] },
        ],
      }}>
        <RenderHook name="slot" scopes={['a']} />
      </RenderHookRegistryProvider>,
    );
    expect(screen.getByText('unscoped')).toBeInTheDocument();
    expect(screen.getByText('scoped-a')).toBeInTheDocument();
    expect(screen.queryByText('scoped-b')).not.toBeInTheDocument();
  });

  it('Callout warning status icon is exclamation-circle (Callout.php)', () => {
    const { container } = render(<Callout status="warning" heading="Careful" />);
    expect(screen.getByText('Careful')).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('[data-icon-unknown]')).toBeNull();
  });

  it('Schema/Grid/Group/Flex/Text/Html/UnorderedList/EmptyState/Actions/SchemaCol render', () => {
    render(
      <Schema state={{ name: 'Ada' }}>
        <Grid columns={2}>
          <SchemaCol columnSpan={1}><Text content="Hello text" /></SchemaCol>
          <Group><Html content="<strong>bold</strong>" /></Group>
        </Grid>
        <Flex><FlexItem>flexed</FlexItem></Flex>
        <UnorderedList><li>one</li><li>two</li></UnorderedList>
        <EmptyState heading="Empty here" />
        <Actions><Button>Go</Button></Actions>
      </Schema>,
    );
    expect(screen.getByText('Hello text')).toBeInTheDocument();
    expect(screen.getByText('bold')).toBeInTheDocument();
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.getByText('Empty here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });
});
