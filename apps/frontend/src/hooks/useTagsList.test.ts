import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/tags.service', () => ({
  fetchTags: vi.fn(),
  createTag: vi.fn(),
  updateTag: vi.fn(),
  deleteTag: vi.fn(),
}));

import { fetchTags } from '@/services/tags.service';
import { useTagsList } from './useTagsList';

const mockFetchTags = fetchTags as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useTagsList', () => {
  it('returns tags on successful fetch', async () => {
    const tags = [{ id: 't1', name: 'Work', color: '#000', userId: 'u1', createdAt: new Date(), updatedAt: new Date() }];
    mockFetchTags.mockResolvedValue(tags);

    const { result } = renderHook(() => useTagsList(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
  });

  it('returns error state when fetch fails', async () => {
    mockFetchTags.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useTagsList(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
