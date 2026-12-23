/** Primitives audit fixes: Toggle/InputOneTimeCode a11y, Icon placeholder,
 *  Section persist key, Breadcrumbs label, Pagination window, LoadingSection. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from '../src/components/primitives/Avatar';
import { Badge } from '../src/components/primitives/Badge';
import { Breadcrumbs } from '../src/components/primitives/Breadcrumbs';
import { Button } from '../src/components/primitives/Button';
import { ButtonGroup } from '../src/components/primitives/ButtonGroup';
import { Callout } from '../src/components/primitives/Callout';
import { Card } from '../src/components/primitives/Card';
import { EmptyState } from '../src/components/primitives/EmptyState';
import { Fieldset } from '../src/components/primitives/Fieldset';
import { Icon } from '../src/components/primitives/Icon';
import { IconButton } from '../src/components/primitives/IconButton';
import { Input } from '../src/components/primitives/Input';
import { InputCheckbox } from '../src/components/primitives/InputCheckbox';
import { InputOneTimeCode } from '../src/components/primitives/InputOneTimeCode';
import { InputRadio } from '../src/components/primitives/InputRadio';
import { InputSelect } from '../src/components/primitives/InputSelect';
import { InputWrapper } from '../src/components/primitives/InputWrapper';
import { Link } from '../src/components/primitives/Link';
import { LoadingIndicator } from '../src/components/primitives/LoadingIndicator';
import { LoadingPlaceholder } from '../src/components/primitives/LoadingPlaceholder';
import { LoadingSection } from '../src/components/primitives/LoadingSection';
import { buildPageWindow, Pagination, PaginationItem } from '../src/components/primitives/Pagination';
import { Section, SectionDescription, SectionHeading } from '../src/components/primitives/Section';
import { Tabs, TabsItem } from '../src/components/primitives/Tabs';
import { Toggle } from '../src/components/primitives/Toggle';
import { Actions } from '../src/components/primitives/Actions';

describe('primitives-a11y', () => {
  it('Toggle exposes name/autoFocus/aria-describedby/aria-invalid', () => {
    render(<><span id="hint">Hint</span><Toggle checked onChange={() => {}} ariaLabel="Active" name="active" ariaDescribedBy="hint" ariaInvalid /></>);
    const sw = screen.getByRole('switch', { name: 'Active' });
    expect(sw).toHaveAttribute('name', 'active');
    expect(sw).toHaveAttribute('aria-describedby', 'hint');
    expect(sw).toHaveAttribute('aria-invalid', 'true');
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it('InputOneTimeCode readOnly stays focusable and blocks edits', async () => {
    const onChange = vi.fn();
    render(<InputOneTimeCode value="123456" onChange={onChange} readOnly placeholder="------" ariaDescribedBy="err" ariaInvalid />);
    const boxes = screen.getAllByRole('textbox');
    expect(boxes[0]).toHaveAttribute('readonly');
    expect(boxes[0]).not.toBeDisabled();
    expect(boxes[0]).toHaveAttribute('aria-invalid', 'true');
    boxes[0].focus();
    expect(boxes[0]).toHaveFocus();
    await userEvent.keyboard('{Backspace}9');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('InputOneTimeCode placeholder distributes per box', () => {
    render(<InputOneTimeCode value="" onChange={() => {}} length={4} placeholder="0000" />);
    for (const box of screen.getAllByRole('textbox')) expect(box).toHaveAttribute('placeholder', '0');
  });

  it('Icon unknown name renders sized placeholder, not null', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(<Icon name="o-definitely-not-registered-xyz" size="lg" />);
    const el = container.querySelector('[data-icon-unknown]');
    expect(el).not.toBeNull();
    expect(el?.className).toContain('fi-icon-unknown');
    expect(el?.className).toContain('fi-size-lg');
    warn.mockRestore();
  });

  it('Section persist key is filament:section:collapsed:{id} (source)', async () => {
    render(<Section heading="Settings" collapsible persistCollapsed persistId="prefs">Body</Section>);
    await userEvent.click(screen.getByText('Settings'));
    expect(localStorage.getItem('filament:section:collapsed:prefs')).toBe('true');
  });

  it('Section reads legacy persist key as fallback', () => {
    localStorage.setItem('filament:section:legacy:collapsed', 'true');
    const { container } = render(<Section heading="Legacy" collapsible persistCollapsed persistId="legacy">Hidden body</Section>);
    expect(container.querySelector('.fi-collapsed')).not.toBeNull();
  });

  it('Breadcrumbs default aria-label is singular Breadcrumb', () => {
    render(<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Posts' }]} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByText('Posts')).toHaveAttribute('aria-current', 'page');
  });

  it('buildPageWindow uses onEachSide(0) Laravel UrlWindow', () => {
    // Two-page caps, window-sized head/tail sliders — see
    // tests/pagination-window.test.tsx for the full matrix.
    expect(buildPageWindow(10, 20)).toEqual([1, 2, 'ellipsis', 10, 'ellipsis', 19, 20]);
    expect(buildPageWindow(1, 42)).toEqual([1, 2, 3, 4, 'ellipsis', 41, 42]);
    expect(buildPageWindow(2, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(buildPageWindow(10, 20, 1)).toEqual([1, 2, 'ellipsis', 9, 10, 11, 'ellipsis', 19, 20]);
  });

  it('Pagination overview singular + Per page label', () => {
    render(<Pagination page={1} pageCount={1} total={1} perPage={10} pageOptions={[10]} onPageChange={() => {}} onPerPageChange={() => {}} />);
    expect(screen.getByText('Showing 1 result')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Per page').length).toBeGreaterThan(0);
  });

  it('LoadingSection honours responsive columnSpan breakpoints', () => {
    const { container } = render(<LoadingSection columnSpan={{ default: 1, lg: 2, '@xl': 3 }} columnStart={{ lg: 2 }} label="Loading" />);
    const el = container.querySelector('.fi-loading-section') as HTMLElement;
    expect(el.className).toMatch(/col/);
    expect(el.style.cssText).toContain('--col-span');
  });

  it('misc primitives render (Avatar Badge Button ButtonGroup Callout Card EmptyState Fieldset IconButton Link)', () => {
    render(<>
      <Avatar src="https://example.com/a.png" alt="Ada" />
      <Badge>Active</Badge>
      <ButtonGroup><Button>One</Button><Button>Two</Button></ButtonGroup>
      <Callout heading="Heads up" description="Careful" />
      <Card><SectionHeading>Card title</SectionHeading><SectionDescription>Desc</SectionDescription></Card>
      <EmptyState heading="Nothing here" />
      <Fieldset label="Group"><span>Inside</span></Fieldset>
      <IconButton icon="o-check" label="Confirm" />
      <Link href="/docs">Docs</Link>
      <Actions><Button>Act</Button></Actions>
    </>);
    expect(screen.getByAltText('Ada')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Heads up')).toBeInTheDocument();
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Docs' })).toBeInTheDocument();
  });

  it('form primitives + loading + tabs + PaginationItem render', () => {
    render(<>
      <InputWrapper><Input placeholder="Ada" /></InputWrapper>
      <InputCheckbox aria-label="Agree" />
      <InputRadio aria-label="Choice" name="c" />
      <InputSelect aria-label="Pick"><option value="a">A</option></InputSelect>
      <LoadingIndicator />
      <LoadingPlaceholder label="Wait" />
      <Tabs><TabsItem active>First</TabsItem></Tabs>
      <PaginationItem active label="3" />
    </>);
    expect(screen.getByPlaceholderText('Ada')).toBeInTheDocument();
    expect(screen.getByLabelText('Agree')).toBeInTheDocument();
    expect(screen.getByText('First')).toBeInTheDocument();
  });
});
