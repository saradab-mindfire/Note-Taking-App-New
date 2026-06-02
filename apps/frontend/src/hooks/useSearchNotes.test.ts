import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/notes.service', () => ({
  searchNotes: vi.fn(),
}));

import { searchNotes } from '@/services/notes.service';
import { useSearchNotes } from './useSearchNotes';

const mockSearchNotes = searchNotes as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useSearchNotes', () => {
  it('returns results on successful search', async () => {
    mockSearchNotes.mockResolvedValue({
      results: [{ id: 'n1', title: 'Result', snippet: 'snippet', score: 0.9 }],
      total: 1,
      page: 1,
      limit: 20,
    });

    const { result } = renderHook(
      () => useSearchNotes({ q: 'hello', page: 1, limit: 20 }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.results).toHaveLength(1);
  });

  it('does not fire when query is empty', () => {
    const { result } = renderHook(
      () => useSearchNotes({ q: '', page: 1, limit: 20 }),
      { wrapper: createWrapper() },
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockSearchNotes).not.toHaveBeenCalled();
  });

  it('does not fire when query is only whitespace', () => {
    const { result } = renderHook(
      () => useSearchNotes({ q: '   ', page: 1, limit: 20 }),
      { wrapper: createWrapper() },
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockSearchNotes).not.toHaveBeenCalled();
  });
});
