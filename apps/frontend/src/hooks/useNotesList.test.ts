import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/notes.service', () => ({
  fetchNotes: vi.fn(),
}));

vi.mock('@/store/notesFilterStore', () => ({
  useNotesFilterStore: vi.fn(() => ({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    tags: [],
    includeDeleted: false,
  })),
}));

import { fetchNotes } from '@/services/notes.service';
import { useNotesList } from './useNotesList';

const mockFetchNotes = fetchNotes as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useNotesList', () => {
  it('returns notes and total on successful fetch', async () => {
    mockFetchNotes.mockResolvedValue({ notes: [{ id: 'n1', title: 'Note 1', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() }], total: 1, page: 1, limit: 20 });

    const { result } = renderHook(() => useNotesList(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.notes).toHaveLength(1);
    expect(result.current.data?.total).toBe(1);
  });

  it('returns error state when fetch fails', async () => {
    mockFetchNotes.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useNotesList(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
