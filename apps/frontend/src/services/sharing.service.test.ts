import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/apiClient', () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from '@/lib/apiClient';
import { fetchShareLinks, createShareLink, revokeShareLink, fetchPublicNote } from './sharing.service';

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

  it('createShareLink passes expiresAt in request body', async () => {
    const expiresAt = '2027-01-01T00:00:00.000Z';
    mockApiRequest.mockResolvedValue({ success: true, data: { token: 'tok', shareUrl: '/share/tok', expiresAt } });

    await createShareLink('note-1', { expiresAt });

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/notes/note-1/share',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ expiresAt }) }),
    );
  });

  it('createShareLink throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Forbidden' });

    await expect(createShareLink('note-1', {})).rejects.toThrow('Forbidden');
  });

  it('fetchPublicNote calls GET /public/share/:token', async () => {
    const noteData = { id: 'n1', title: 'Shared', content: '', createdAt: new Date(), updatedAt: new Date(), viewCount: 2 };
    mockApiRequest.mockResolvedValue({ success: true, data: noteData });

    await fetchPublicNote('tok123');

    expect(mockApiRequest).toHaveBeenCalledWith('/public/share/tok123');
  });

  it('fetchPublicNote returns note data on success', async () => {
    const noteData = { id: 'n1', title: 'Shared Note', content: '<p>Hi</p>', createdAt: new Date(), updatedAt: new Date(), viewCount: 5 };
    mockApiRequest.mockResolvedValue({ success: true, data: noteData });

    const result = await fetchPublicNote('tok123');

    expect(result.title).toBe('Shared Note');
    expect(result.viewCount).toBe(5);
  });

  it('fetchPublicNote throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Link has expired' });

    await expect(fetchPublicNote('tok123')).rejects.toThrow('Link has expired');
  });
});
