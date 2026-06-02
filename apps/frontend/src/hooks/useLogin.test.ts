import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/lib/apiClient', () => ({ apiRequest: vi.fn() }));
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(() => ({ setAuth: vi.fn() })),
}));

import { apiRequest } from '@/lib/apiClient';
import { useLogin } from './useLogin';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useLogin', () => {
  it('calls login API endpoint on mutate', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: { accessToken: 'at', refreshToken: 'rt', user: { id: 'u1', email: 'a@b.com' } } });

    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', password: 'Password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockApiRequest).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({ method: 'POST' }));
  });

  it('returns error state when login fails', async () => {
    mockApiRequest.mockRejectedValue(new Error('Invalid credentials'));

    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', password: 'wrong' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
