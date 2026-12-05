import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

beforeEach(() => {
  window.localStorage.clear();
});

describe('Algorithm lesson page', () => {
  it('renders the explanation, code and an interactive visualiser', () => {
    renderApp('/algorithms/bubble-sort');

    expect(screen.getByRole('heading', { level: 1, name: 'Bubble Sort' })).toBeInTheDocument();
    expect(screen.getByText(/Start with \[5, 1, 4, 2, 8\]/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /play animation/i })).toBeInTheDocument();
    expect(screen.getByText('bubble_sort.py')).toBeInTheDocument();
    expect(screen.getByText(/Everyday analogy/i)).toBeInTheDocument();
    expect(screen.getAllByText(/O\(n²\)/).length).toBeGreaterThan(0);
  });

  it('steps through the animation one operation at a time', async () => {
    const user = userEvent.setup();
    renderApp('/algorithms/bubble-sort');

    await user.click(screen.getByRole('button', { name: /next step/i }));

    expect(screen.getByText(/Compare 5 and 1/)).toBeInTheDocument();
    expect(screen.getByText(/^2\/\d+$/)).toBeInTheDocument();
  });

  it('switches the code example language', async () => {
    const user = userEvent.setup();
    renderApp('/algorithms/bubble-sort');

    await user.click(screen.getByRole('button', { name: 'Java' }));

    expect(screen.getByText('bubble_sort.java')).toBeInTheDocument();
    expect(screen.getByLabelText('Bubble Sort Java').textContent).toContain('public class BubbleSort');
  });

  it('switches between code and pseudocode', async () => {
    const user = userEvent.setup();
    renderApp('/algorithms/binary-search');

    await user.click(screen.getByRole('tab', { name: /pseudocode/i }));

    expect(screen.getByLabelText('Binary Search pseudocode')).toBeInTheDocument();
    expect(screen.getByText('binary_search.pseudo')).toBeInTheDocument();
  });

  it('falls back gracefully when the preferred language is not ready', () => {
    window.localStorage.setItem('codelearn-language', 'rust');
    renderApp('/algorithms/linear-search');

    expect(screen.getByText(/code is on the roadmap/i)).toBeInTheDocument();
    expect(screen.getByText('linear_search.py')).toBeInTheDocument();
  });

  it('shows a 404 for an unknown lesson', () => {
    renderApp('/algorithms/does-not-exist');

    expect(
      screen.getByRole('heading', { level: 1, name: /this page ran off the graph/i }),
    ).toBeInTheDocument();
  });
});
