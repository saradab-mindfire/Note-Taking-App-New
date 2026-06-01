import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/apiClient', () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from '@/lib/apiClient';
import { fetchTags } from './tags.service';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('tags.service', () => {
  it('fetchTags calls GET /api/tags', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: [] });

    const result = await fetchTags();

    expect(mockApiRequest).toHaveBeenCalledWith('/api/tags');
    expect(result).toEqual([]);
  });

  it('throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Unauthorized' });

    await expect(fetchTags()).rejects.toThrow('Unauthorized');
  });
});
