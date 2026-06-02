import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/lib/apiClient', () => ({ apiRequest: vi.fn() }));

import { apiRequest } from '@/lib/apiClient';
import { useForgotPassword } from './useForgotPassword';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useForgotPassword', () => {
  it('calls forgot-password API endpoint on mutate', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: {} });

    const { result } = renderHook(() => useForgotPassword(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockApiRequest).toHaveBeenCalledWith('/api/auth/forgot-password', expect.objectContaining({ method: 'POST' }));
  });

  it('returns error state when request fails', async () => {
    mockApiRequest.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useForgotPassword(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'noone@example.com' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
