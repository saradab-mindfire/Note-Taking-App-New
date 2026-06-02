import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const mockMutate = vi.fn();

vi.mock('@/hooks/useResetPassword', () => ({
  useResetPassword: vi.fn(() => ({ mutate: mockMutate, isPending: false, error: null })),
}));

import { ResetPasswordPage } from './ResetPasswordPage';

function renderWithEmail(email?: string) {
  return render(
    <MemoryRouter
      initialEntries={[{ pathname: '/reset-password', state: email ? { email } : undefined }]}
    >
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/forgot-password" element={<div>Forgot password</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ResetPasswordPage', () => {
  it('redirects to /forgot-password when no email in state', () => {
    renderWithEmail(undefined);
    expect(screen.getByText('Forgot password')).toBeInTheDocument();
  });

  it('renders OTP and password fields when email is provided', () => {
    renderWithEmail('alice@example.com');
    expect(screen.getByLabelText(/reset code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
  });

  it('shows validation error when passwords do not match', async () => {
    renderWithEmail('alice@example.com');
    await userEvent.type(screen.getByLabelText(/reset code/i), '123456');
    await userEvent.type(screen.getByLabelText(/^new password$/i), 'NewPass1!');
    await userEvent.type(screen.getByLabelText(/confirm new password/i), 'Different1!');
    await userEvent.click(screen.getByRole('button', { name: /reset password/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it('calls useResetPassword mutate on valid submission', async () => {
    renderWithEmail('alice@example.com');
    await userEvent.type(screen.getByLabelText(/reset code/i), '123456');
    await userEvent.type(screen.getByLabelText(/^new password$/i), 'NewPass1!');
    await userEvent.type(screen.getByLabelText(/^confirm new password$/i), 'NewPass1!');
    await userEvent.click(screen.getByRole('button', { name: /reset password/i }));
    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'alice@example.com', otp: '123456', newPassword: 'NewPass1!' }),
      expect.any(Object),
    );
  });
});
