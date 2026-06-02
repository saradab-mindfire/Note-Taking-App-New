import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/versions.service', () => ({
  fetchNoteVersions: vi.fn(),
  restoreNoteVersion: vi.fn(),
}));

import { fetchNoteVersions } from '@/services/versions.service';
import { useVersionList } from './useVersionList';

const mockFetchNoteVersions = fetchNoteVersions as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useVersionList', () => {
  it('fetches versions when noteId is provided and drawer is open', async () => {
    mockFetchNoteVersions.mockResolvedValue({ versions: [], total: 0, page: 1, limit: 20 });

    const { result } = renderHook(() => useVersionList('note-1', true), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockFetchNoteVersions).toHaveBeenCalledWith('note-1', { page: 1, limit: 20 });
  });

  it('does not fetch when drawer is closed', () => {
    const { result } = renderHook(() => useVersionList('note-1', false), { wrapper: createWrapper() });

    expect(result.current.isFetching).toBe(false);
    expect(mockFetchNoteVersions).not.toHaveBeenCalled();
  });

  it('returns error state when fetch fails', async () => {
    mockFetchNoteVersions.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useVersionList('note-1', true), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
