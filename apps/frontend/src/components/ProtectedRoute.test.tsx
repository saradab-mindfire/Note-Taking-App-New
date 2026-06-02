import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}));

import { useAuthStore } from '@/store/authStore';
import { ProtectedRoute } from './ProtectedRoute';

const mockUseAuthStore = useAuthStore as unknown as ReturnType<typeof vi.fn>;

function renderProtectedRoute(accessToken: string | null, isAuthLoading = false) {
  mockUseAuthStore.mockReturnValue({ accessToken, isAuthLoading });
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </Route>
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('renders children when user is authenticated', () => {
    renderProtectedRoute('valid-token', false);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('redirects to /login when user is not authenticated', () => {
    renderProtectedRoute(null, false);
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('shows loading spinner while auth state is loading', () => {
    renderProtectedRoute(null, true);
    expect(document.querySelector('.animate-spin')).toBeInTheDocument();
  });
});
