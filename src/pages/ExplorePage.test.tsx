import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ALGORITHMS } from '../data/algorithms';
import { renderApp } from '../test/render';

beforeEach(() => {
  window.localStorage.clear();
});

describe('Explore page', () => {
  it('shows the first 6 lessons by default with a See more button', () => {
    renderApp('/explore');
    const main = screen.getByRole('main');

    expect(
      within(main).getByRole('heading', { level: 1, name: /every algorithm, one calm explanation/i }),
    ).toBeInTheDocument();
    expect(within(main).getByRole('heading', { level: 3, name: 'Bubble Sort' })).toBeInTheDocument();
    expect(within(main).getByText(`Showing 6 of ${ALGORITHMS.length} lessons`)).toBeInTheDocument();
    expect(within(main).getByRole('button', { name: /see more/i })).toBeInTheDocument();
  });

  it('loads 6 more lessons when clicking See more', async () => {
    const user = userEvent.setup();
    renderApp('/explore');
    const main = screen.getByRole('main');

    await user.click(within(main).getByRole('button', { name: /see more/i }));

    expect(within(main).getByText(`Showing 12 of ${ALGORITHMS.length} lessons`)).toBeInTheDocument();
  });

  it('filters lessons as the learner types', async () => {
    const user = userEvent.setup();
    renderApp('/explore');
    const search = screen.getByRole('searchbox', { name: /search algorithms/i });

    await user.type(search, 'binary search');

    const main = screen.getByRole('main');
    expect(
      within(main).getByRole('heading', { level: 3, name: 'Binary Search' }),
    ).toBeInTheDocument();
    expect(
      within(main).queryByRole('heading', { level: 3, name: 'Bubble Sort' }),
    ).not.toBeInTheDocument();
  });

  it('reads category filters from the URL', () => {
    renderApp('/explore?category=recursion');
    const main = screen.getByRole('main');

    expect(
      within(main).getByRole('heading', { level: 3, name: 'Fibonacci Sequence' }),
    ).toBeInTheDocument();
    expect(
      within(main).getByRole('heading', { level: 3, name: 'Factorial' }),
    ).toBeInTheDocument();
    expect(
      within(main).queryByRole('heading', { level: 3, name: 'Bubble Sort' }),
    ).not.toBeInTheDocument();
  });

  it('shows a helpful empty state when nothing matches', () => {
    renderApp('/explore?q=zzzzz');
    const main = screen.getByRole('main');

    expect(
      within(main).getByRole('heading', { level: 2, name: /no lessons match/i }),
    ).toBeInTheDocument();
    expect(within(main).getAllByRole('button', { name: /reset filters/i }).length).toBeGreaterThan(0);
  });

  it('resets filters and restores the initial 6-lesson page', async () => {
    const user = userEvent.setup();
    renderApp('/explore?q=bubble&category=sorting');
    const main = screen.getByRole('main');

    await user.click(within(main).getByRole('button', { name: 'Reset' }));

    expect(within(main).getByText(`Showing 6 of ${ALGORITHMS.length} lessons`)).toBeInTheDocument();
  });

  it('filters by difficulty', () => {
    renderApp('/explore?difficulty=Beginner');
    const main = screen.getByRole('main');

    expect(
      within(main).getByRole('heading', { level: 3, name: 'Bubble Sort' }),
    ).toBeInTheDocument();
    expect(
      within(main).queryByRole('heading', { level: 3, name: 'Binary Search' }),
    ).not.toBeInTheDocument();
  });
});
