import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  buildPageWindow,
  Pagination,
} from '../src/components/primitives/Pagination';

/**
 * Windows pinned to Illuminate\Pagination\UrlWindow as Filament tables
 * drive it: CanPaginateRecords paginates with onEachSide(0), so the
 * official demo strip for page 1 of 42 is 1 2 3 4 ... 41 42.
 */
describe('buildPageWindow (Laravel UrlWindow, Filament onEachSide(0))', () => {
  it('near the start: window-sized head plus two-page tail cap', () => {
    for (const page of [1, 2, 3, 4]) {
      expect(buildPageWindow(page, 42)).toEqual([
        1, 2, 3, 4, 'ellipsis', 41, 42,
      ]);
    }
    expect(buildPageWindow(1, 18)).toEqual([1, 2, 3, 4, 'ellipsis', 17, 18]);
  });

  it('in the middle: two-page caps around the current page only', () => {
    expect(buildPageWindow(5, 42)).toEqual([
      1, 2, 'ellipsis', 5, 'ellipsis', 41, 42,
    ]);
    expect(buildPageWindow(21, 42)).toEqual([
      1, 2, 'ellipsis', 21, 'ellipsis', 41, 42,
    ]);
    // Last full-slider page: 38 is not > 42 - window (38).
    expect(buildPageWindow(38, 42)).toEqual([
      1, 2, 'ellipsis', 38, 'ellipsis', 41, 42,
    ]);
  });

  it('near the end: two-page head cap plus window-sized tail', () => {
    for (const page of [39, 40, 41, 42]) {
      expect(buildPageWindow(page, 42)).toEqual([
        1, 2, 'ellipsis', 39, 40, 41, 42,
      ]);
    }
  });

  it('small totals render every page (lastPage < onEachSide*2 + 8)', () => {
    expect(buildPageWindow(1, 1)).toEqual([1]);
    expect(buildPageWindow(2, 2)).toEqual([1, 2]);
    expect(buildPageWindow(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    // 8 is not < 8, so it already slides.
    expect(buildPageWindow(1, 8)).toEqual([1, 2, 3, 4, 'ellipsis', 7, 8]);
    expect(buildPageWindow(5, 8)).toEqual([1, 2, 'ellipsis', 5, 6, 7, 8]);
    expect(buildPageWindow(8, 8)).toEqual([1, 2, 'ellipsis', 5, 6, 7, 8]);
  });

  it('honours other onEachSide values like UrlWindow does', () => {
    // onEachSide(1): window = 5, small below 10 pages.
    expect(buildPageWindow(1, 42, 1)).toEqual([
      1, 2, 3, 4, 5, 6, 'ellipsis', 41, 42,
    ]);
    expect(buildPageWindow(21, 42, 1)).toEqual([
      1, 2, 'ellipsis', 20, 21, 22, 'ellipsis', 41, 42,
    ]);
    expect(buildPageWindow(42, 42, 1)).toEqual([
      1, 2, 'ellipsis', 37, 38, 39, 40, 41, 42,
    ]);
    expect(buildPageWindow(5, 9, 1)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    // onEachSide(3) is the Laravel paginator default.
    expect(buildPageWindow(1, 42, 3)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 'ellipsis', 41, 42,
    ]);
    expect(buildPageWindow(21, 42, 3)).toEqual([
      1, 2, 'ellipsis', 18, 19, 20, 21, 22, 23, 24, 'ellipsis', 41, 42,
    ]);
    expect(buildPageWindow(7, 13, 3)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
    ]);
  });

  it('clamps out-of-range input instead of emitting broken windows', () => {
    expect(buildPageWindow(0, 42)).toEqual(buildPageWindow(1, 42));
    expect(buildPageWindow(99, 42)).toEqual(buildPageWindow(42, 42));
    expect(buildPageWindow(1, 0)).toEqual([1]);
  });
});

describe('Pagination strip', () => {
  it('page 1 of 42 shows 1 2 3 4 ... 41 42 with next, no previous', () => {
    render(<Pagination page={1} pageCount={42} onPageChange={() => {}} />);
    for (const label of ['1', '2', '3', '4', '41', '42']) {
      expect(screen.getByLabelText(`Go to page ${label}`)).toBeInTheDocument();
    }
    expect(screen.queryByLabelText('Go to page 5')).not.toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeEnabled();
    expect(screen.queryByLabelText('Previous page')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Go to page 1')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('last page shows the ending window, previous enabled, next disabled', () => {
    render(<Pagination page={42} pageCount={42} onPageChange={() => {}} />);
    for (const label of ['1', '2', '39', '40', '41', '42']) {
      expect(screen.getByLabelText(`Go to page ${label}`)).toBeInTheDocument();
    }
    expect(screen.queryByLabelText('Go to page 38')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Previous page')).toBeEnabled();
    expect(screen.getByLabelText('Next page')).toBeDisabled();
  });
});
