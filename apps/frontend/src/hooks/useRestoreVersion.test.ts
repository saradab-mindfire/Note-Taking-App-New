import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@/services/versions.service', () => ({
  restoreNoteVersion: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { restoreNoteVersion } from '@/services/versions.service';
import { useRestoreVersion } from './useRestoreVersion';

const mockRestoreNoteVersion = restoreNoteVersion as ReturnType<typeof vi.fn>;

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useRestoreVersion', () => {
  it('calls restoreNoteVersion with noteId and versionId', async () => {
    mockRestoreNoteVersion.mockResolvedValue({ id: 'note-1', title: 'Restored', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() });

    const { result } = renderHook(() => useRestoreVersion('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate('v-1');
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockRestoreNoteVersion).toHaveBeenCalledWith('note-1', 'v-1');
  });

  it('exposes error state when restore fails', async () => {
    mockRestoreNoteVersion.mockRejectedValue(Object.assign(new Error('Not found'), { status: 404 }));

    const { result } = renderHook(() => useRestoreVersion('note-1'), { wrapper: createWrapper() });

    act(() => {
      result.current.mutate('v-999');
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
