import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/notes.service', () => ({
  fetchNote: vi.fn(),
}));

import { fetchNote } from '@/services/notes.service';
import { useNote } from './useNote';

const mockFetchNote = fetchNote as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useNote', () => {
  it('returns note data on successful fetch', async () => {
    const note = { id: 'n1', title: 'Test', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() };
    mockFetchNote.mockResolvedValue(note);

    const { result } = renderHook(() => useNote('n1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe('n1');
  });

  it('returns error state when fetch fails', async () => {
    mockFetchNote.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useNote('n1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('does not fetch when id is empty', () => {
    const { result } = renderHook(() => useNote(''), { wrapper: createWrapper() });

    expect(result.current.isFetching).toBe(false);
    expect(mockFetchNote).not.toHaveBeenCalled();
  });
});
