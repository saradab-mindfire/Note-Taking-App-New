import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/lib/apiClient', () => ({ apiRequest: vi.fn() }));

import { apiRequest } from '@/lib/apiClient';
import { useRegister } from './useRegister';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useRegister', () => {
  it('calls register API endpoint on mutate', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: { id: 'u1', email: 'a@b.com' } });

    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', password: 'Password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockApiRequest).toHaveBeenCalledWith('/api/auth/register', expect.objectContaining({ method: 'POST' }));
  });

  it('returns error state when registration fails', async () => {
    mockApiRequest.mockRejectedValue(new Error('Email already taken'));

    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', password: 'Password1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
