/** Infolists audit fixes: ImageEntry defaults, IconEntry boolean false,
 *  RepeatableEntry single-variant DOM, entry coverage. */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeEntry } from '../src/components/infolists/CodeEntry';
import { ColorEntry } from '../src/components/infolists/ColorEntry';
import { EntryPlaceholder, EntryShell, Infolist } from '../src/components/infolists/EntryShell';
import { IconEntry } from '../src/components/infolists/IconEntry';
import { ImageEntry } from '../src/components/infolists/ImageEntry';
import { KeyValueEntry } from '../src/components/infolists/KeyValueEntry';
import { RepeatableEntry } from '../src/components/infolists/RepeatableEntry';
import { TextEntry } from '../src/components/infolists/TextEntry';
import { ViewEntry } from '../src/components/infolists/ViewEntry';

describe('infolists-entries', () => {
  it('ImageEntry non-stacked default height 8rem, width auto', () => {
    render(<ImageEntry name="photo" label="Photo" src="https://example.com/p.png" alt="P" />);
    const img = screen.getByAltText('P') as HTMLImageElement;
    expect(img.style.height).toBe('8rem');
    expect(img.style.width).toBe('');
  });

  it('ImageEntry stacked default 2.5rem; circular width = height', () => {
    render(<>
      <ImageEntry name="team" label="Team" stacked src={['https://example.com/a.png']} alt="A" />
      <ImageEntry name="avatar" label="Avatar" circular src="https://example.com/b.png" alt="B" />
    </>);
    expect((screen.getByAltText('A') as HTMLImageElement).style.height).toBe('2.5rem');
    const b = screen.getByAltText('B') as HTMLImageElement;
    expect(b.style.height).toBe('8rem');
    expect(b.style.width).toBe('8rem');
  });

  it('IconEntry boolean defaults + trueIcon/falseIcon false hides icon', () => {
    const { container, rerender } = render(<IconEntry name="ok" label="OK" value={true} boolean />);
    expect(screen.getByRole('img', { name: 'Yes' })).toBeInTheDocument();
    rerender(<IconEntry name="ok" label="OK" value={false} boolean falseIcon={false} />);
    expect(screen.queryByRole('img', { name: 'No' })).not.toBeInTheDocument();
    expect(container.querySelector('.fi-in-icon-item')).toBeNull();
  });

  it('RepeatableEntry table mode mounts one variant only (no duplicate DOM)', () => {
    render(
      <RepeatableEntry
        name="items" label="Items"
        items={[{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }]}
        tableColumns={[{ key: 'name', label: 'Name' }]}
        renderItem={(item) => <span>{String(item.name)}</span>}
      />,
    );
    // jsdom container width 0 -> stacked variant; content appears once.
    expect(screen.getAllByText('Alpha')).toHaveLength(1);
    expect(screen.getAllByText('Beta')).toHaveLength(1);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('TextEntry ColorEntry CodeEntry KeyValueEntry ViewEntry render', () => {
    render(<Infolist>
      <TextEntry name="title" label="Title" value="Hello" />
      <ColorEntry name="brand" label="Brand" value="#ff0000" />
      <CodeEntry name="payload" label="Payload" code={{ a: 1 }} language="json" />
      <KeyValueEntry name="meta" label="Meta" data={{ plan: 'pro', nested: { x: 1 } }} />
      <ViewEntry name="custom" label="Custom" value={42} render={({ value }) => <span>value:{String(value)}</span>} />
      <EntryShell label="Shell"><EntryPlaceholder>—</EntryPlaceholder></EntryShell>
    </Infolist>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(document.body.textContent).toContain('"a"');
    expect(screen.getByText('pro')).toBeInTheDocument();
    expect(screen.getByText('value:42')).toBeInTheDocument();
  });

  it('KeyValueEntry empty + TextEntry placeholder', () => {
    render(<>
      <KeyValueEntry name="meta" label="Meta" data={{}} />
      <TextEntry name="empty" label="Empty" value={null} />
    </>);
    expect(screen.getByText('No entries')).toBeInTheDocument();
  });
});
