import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/render';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Contact page', () => {
  it('validates required fields before accepting a message', async () => {
    const user = userEvent.setup();
    renderApp('/contact');

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText(/please tell us your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please add an email address/i)).toBeInTheDocument();
    expect(screen.getByText(/please write a short message/i)).toBeInTheDocument();
  });

  it('rejects an invalid email address', async () => {
    const user = userEvent.setup();
    renderApp('/contact');

    await user.type(screen.getByLabelText('Your name'), 'Ada');
    await user.type(screen.getByLabelText('Email address'), 'not-an-email');
    await user.type(screen.getByLabelText('Message'), 'I would love to learn more about graphs.');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText(/does not look right/i)).toBeInTheDocument();
  });

  it('confirms a valid submission locally', async () => {
    const user = userEvent.setup();
    renderApp('/contact');

    await user.type(screen.getByLabelText('Your name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email address'), 'ada@example.com');
    await user.type(
      screen.getByLabelText('Message'),
      'Please add a lesson for reading stack traces.',
    );
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText(/passed validation/i)).toBeInTheDocument();
    expect(screen.getByText(/connect a form service/i)).toBeInTheDocument();
  });

  it('shows the contact email without Response Time or Requesting a language, and copies to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderApp('/contact');

    expect(screen.queryByText(/response time/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/requesting a language\?/i)).not.toBeInTheDocument();

    const emailLink = screen.getByRole('link', { name: 'senupriyangshu@gmail.com' });
    expect(emailLink).toHaveAttribute('href', 'mailto:senupriyangshu@gmail.com');

    await user.click(screen.getByRole('button', { name: /copy email address/i }));

    expect(writeText).toHaveBeenCalledWith('senupriyangshu@gmail.com');
    expect(screen.getByText('Copied')).toBeInTheDocument();
  });
});
