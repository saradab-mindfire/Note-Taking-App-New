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

import { revokeShareLink } from '@/services/sharing.service';
import { useRevokeShareLink } from './useRevokeShareLink';

const mockRevokeShareLink = revokeShareLink as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useRevokeShareLink', () => {
  it('calls revokeShareLink service on mutate', async () => {
    mockRevokeShareLink.mockResolvedValue(undefined);

    const { result } = renderHook(() => useRevokeShareLink('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate('tok123');
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockRevokeShareLink).toHaveBeenCalledWith('tok123');
  });

  it('returns error state when mutation fails', async () => {
    mockRevokeShareLink.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useRevokeShareLink('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate('bad-tok');
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
