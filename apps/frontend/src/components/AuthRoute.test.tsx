import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}));

import { useAuthStore } from '@/store/authStore';
import { AuthRoute } from './AuthRoute';

const mockUseAuthStore = useAuthStore as unknown as ReturnType<typeof vi.fn>;

function renderAuthRoute(accessToken: string | null, isAuthLoading = false) {
  mockUseAuthStore.mockReturnValue({ accessToken, isAuthLoading });
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route element={<AuthRoute />}>
          <Route path="/login" element={<div>Login page</div>} />
        </Route>
        <Route path="/" element={<div>Home page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AuthRoute', () => {
  it('renders outlet (login page) when user is not authenticated', () => {
    renderAuthRoute(null, false);
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects to / when user is authenticated', () => {
    renderAuthRoute('valid-token', false);
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });

  it('renders loading spinner while auth is loading', () => {
    renderAuthRoute(null, true);
    expect(document.querySelector('.animate-spin')).toBeInTheDocument();
  });
});
