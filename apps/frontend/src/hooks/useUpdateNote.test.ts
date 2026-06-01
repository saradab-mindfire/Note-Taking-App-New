import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/notes.service', () => ({
  updateNote: vi.fn(),
}));

import { updateNote } from '@/services/notes.service';
import { useUpdateNote } from './useUpdateNote';

const mockUpdateNote = updateNote as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useUpdateNote', () => {
  it('calls updateNote service with the note id and dto', async () => {
    const updated = { id: 'note-1', title: 'Updated', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() };
    mockUpdateNote.mockResolvedValue(updated);

    const { result } = renderHook(() => useUpdateNote('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ title: 'Updated' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockUpdateNote).toHaveBeenCalledWith('note-1', { title: 'Updated' });
  });

  it('exposes error state when updateNote fails', async () => {
    mockUpdateNote.mockRejectedValue(new Error('Server error'));

    const { result } = renderHook(() => useUpdateNote('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate({ title: 'Bad' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
