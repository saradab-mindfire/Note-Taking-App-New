import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/apiClient', () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from '@/lib/apiClient';
import { fetchNoteVersions, restoreNoteVersion } from './versions.service';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

const versionListResponse = { versions: [], total: 0, page: 1, limit: 20 };
const noteResponse = { id: 'n1', title: 'Restored', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() };

describe('versions.service', () => {
  it('fetchNoteVersions calls GET /api/notes/:id/versions', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: versionListResponse });

    await fetchNoteVersions('note-1', { page: 1, limit: 20 });

    expect(mockApiRequest).toHaveBeenCalledWith(
      expect.stringContaining('/api/notes/note-1/versions'),
    );
  });

  it('restoreNoteVersion calls POST /api/notes/:id/versions/:versionId/restore', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: noteResponse });

    await restoreNoteVersion('note-1', 'v-1');

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/notes/note-1/versions/v-1/restore',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Version not found' });

    await expect(fetchNoteVersions('note-1', { page: 1, limit: 20 })).rejects.toThrow('Version not found');
  });
});
