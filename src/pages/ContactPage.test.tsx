import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

beforeEach(() => {
  window.localStorage.clear();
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
});
