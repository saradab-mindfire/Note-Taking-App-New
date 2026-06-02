import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/lib/apiClient', () => ({ apiRequest: vi.fn() }));

import { apiRequest } from '@/lib/apiClient';
import { useResetPassword } from './useResetPassword';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useResetPassword', () => {
  it('calls reset-password API endpoint on mutate', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: {} });

    const { result } = renderHook(() => useResetPassword(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', otp: '123456', newPassword: 'NewPass1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockApiRequest).toHaveBeenCalledWith('/api/auth/reset-password', expect.objectContaining({ method: 'POST' }));
  });

  it('returns error state when reset fails', async () => {
    mockApiRequest.mockRejectedValue(new Error('Invalid OTP'));

    const { result } = renderHook(() => useResetPassword(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ email: 'a@b.com', otp: '000000', newPassword: 'NewPass1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
