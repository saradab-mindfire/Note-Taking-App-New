import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/notes.service', () => ({
  fetchNote: vi.fn(),
  fetchNotes: vi.fn(),
  createNote: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
  searchNotes: vi.fn(),
}));

import { createNote } from '@/services/notes.service';
import { useCreateNote } from './useCreateNote';

const mockCreateNote = createNote as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCreateNote', () => {
  it('calls createNote service and returns created note on success', async () => {
    const note = { id: 'n1', title: 'New Note', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() };
    mockCreateNote.mockResolvedValue(note);

    const { result } = renderHook(() => useCreateNote(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ title: 'New Note', content: '' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe('n1');
  });

  it('returns error state when mutation fails', async () => {
    mockCreateNote.mockRejectedValue(new Error('Server error'));

    const { result } = renderHook(() => useCreateNote(), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ title: 'New Note', content: '' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
