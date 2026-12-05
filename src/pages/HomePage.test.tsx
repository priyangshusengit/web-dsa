import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

beforeEach(() => {
  window.localStorage.clear();
});

describe('Home page', () => {
  it('presents the value proposition and primary actions', () => {
    renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: /learn code by watching it think/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore the library/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /try bubble sort/i })).toBeInTheDocument();
    expect(screen.getByText(/live trace/i)).toBeInTheDocument();
  });

  it('shows featured lessons and an embedded working demo', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { level: 3, name: 'Bubble Sort' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Binary Search' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Valid Parentheses' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Bubble sort demo')).toBeInTheDocument();
    expect(screen.getByText(/Start with \[5, 1, 4, 2, 8\]/)).toBeInTheDocument();
  });

  it('lists all twenty languages and marks the core ones', () => {
    renderApp('/');

    expect(screen.getAllByText('Python').length).toBeGreaterThan(0);
    expect(screen.getAllByText('MATLAB').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Haskell').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/soon/i).length).toBeGreaterThan(5);
  });
});
