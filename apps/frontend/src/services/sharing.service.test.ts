import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/apiClient', () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from '@/lib/apiClient';
import { fetchShareLinks, createShareLink, revokeShareLink } from './sharing.service';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('sharing.service', () => {
  it('fetchShareLinks calls GET /api/notes/:id/shares', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: [] });

    await fetchShareLinks('note-1');

    expect(mockApiRequest).toHaveBeenCalledWith('/api/notes/note-1/shares');
  });

  it('createShareLink calls POST /api/notes/:id/share', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: { token: 'tok', shareUrl: '/share/tok', expiresAt: null } });

    await createShareLink('note-1', {});

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/notes/note-1/share',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('revokeShareLink calls DELETE /api/share/:token', async () => {
    mockApiRequest.mockResolvedValue(undefined);

    await revokeShareLink('tok123');

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/share/tok123',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Forbidden' });

    await expect(fetchShareLinks('note-1')).rejects.toThrow('Forbidden');
  });

  it('revokeShareLink propagates error when apiRequest throws (403 response)', async () => {
    const err = Object.assign(new Error('Forbidden'), { status: 403 });
    mockApiRequest.mockRejectedValue(err);

    await expect(revokeShareLink('tok123')).rejects.toThrow('Forbidden');
  });
});
