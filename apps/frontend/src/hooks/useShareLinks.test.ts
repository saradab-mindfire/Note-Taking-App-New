import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/sharing.service', () => ({
  fetchShareLinks: vi.fn(),
  createShareLink: vi.fn(),
  revokeShareLink: vi.fn(),
  fetchPublicNote: vi.fn(),
}));

import { fetchShareLinks } from '@/services/sharing.service';
import { useShareLinks } from './useShareLinks';

const mockFetchShareLinks = fetchShareLinks as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useShareLinks', () => {
  it('fetches share links when noteId is provided', async () => {
    mockFetchShareLinks.mockResolvedValue([]);

    const { result } = renderHook(() => useShareLinks('note-1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockFetchShareLinks).toHaveBeenCalledWith('note-1');
  });

  it('does not fetch when noteId is undefined', () => {
    const { result } = renderHook(() => useShareLinks(undefined), { wrapper: createWrapper() });

    expect(result.current.isFetching).toBe(false);
    expect(mockFetchShareLinks).not.toHaveBeenCalled();
  });

  it('returns error state when fetch fails', async () => {
    mockFetchShareLinks.mockRejectedValue(new Error('Forbidden'));

    const { result } = renderHook(() => useShareLinks('note-1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
