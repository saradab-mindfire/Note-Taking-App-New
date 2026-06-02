import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/sharing.service', () => ({
  fetchShareLinks: vi.fn(),
  createShareLink: vi.fn(),
  revokeShareLink: vi.fn(),
  fetchPublicNote: vi.fn(),
}));

import { createShareLink } from '@/services/sharing.service';
import { useCreateShareLink } from './useCreateShareLink';

const mockCreateShareLink = createShareLink as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCreateShareLink', () => {
  it('calls createShareLink service on mutate', async () => {
    mockCreateShareLink.mockResolvedValue({ token: 'tok', shareUrl: '/share/tok', expiresAt: null });

    const { result } = renderHook(() => useCreateShareLink('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({});
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCreateShareLink).toHaveBeenCalledWith('note-1', {});
  });

  it('returns error state when mutation fails', async () => {
    mockCreateShareLink.mockRejectedValue(new Error('Forbidden'));

    const { result } = renderHook(() => useCreateShareLink('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({});
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
