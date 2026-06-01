import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const mockMutate = vi.fn();

vi.mock('@/hooks/useForgotPassword', () => ({
  useForgotPassword: vi.fn(() => ({ mutate: mockMutate, isPending: false, error: null })),
}));

import { ForgotPasswordPage } from './ForgotPasswordPage';

function renderPage() {
  return render(
    <MemoryRouter>
      <ForgotPasswordPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ForgotPasswordPage', () => {
  it('renders email field and submit button', () => {
    renderPage();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send reset code/i })).toBeInTheDocument();
  });

  it('calls useForgotPassword mutate with email on valid submission', async () => {
    renderPage();
    await userEvent.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await userEvent.click(screen.getByRole('button', { name: /send reset code/i }));
    expect(mockMutate).toHaveBeenCalledWith(
      { email: 'alice@example.com' },
      expect.any(Object),
    );
  });

  it('shows validation error when email is empty', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: /send reset code/i }));
    expect(await screen.findByText(/invalid email/i)).toBeInTheDocument();
  });
});
