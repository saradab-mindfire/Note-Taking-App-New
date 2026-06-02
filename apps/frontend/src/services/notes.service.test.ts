import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/apiClient', () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from '@/lib/apiClient';
import { fetchNotes, fetchNote, createNote, updateNote, deleteNote, searchNotes } from './notes.service';

const mockApiRequest = apiRequest as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

const noteResponse = { id: 'n1', title: 'Note', content: '', tags: [], deletedAt: null, createdAt: new Date(), updatedAt: new Date() };
const notesListResponse = { notes: [noteResponse], total: 1, page: 1, limit: 20 };

describe('notes.service', () => {
  it('fetchNotes calls GET /api/notes with query params', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: notesListResponse });

    const result = await fetchNotes({ page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc', tags: [], includeDeleted: false });

    expect(mockApiRequest).toHaveBeenCalledWith(
      expect.stringContaining('/api/notes?'),
    );
    expect(result.notes).toHaveLength(1);
  });

  it('fetchNote calls GET /api/notes/:id', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: noteResponse });

    await fetchNote('n1');

    expect(mockApiRequest).toHaveBeenCalledWith('/api/notes/n1');
  });

  it('createNote calls POST /api/notes', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: noteResponse });

    await createNote({ title: 'New Note', content: '' });

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/notes',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('updateNote calls PATCH /api/notes/:id', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: noteResponse });

    await updateNote('n1', { title: 'Updated' });

    expect(mockApiRequest).toHaveBeenCalledWith(
      '/api/notes/n1',
      expect.objectContaining({ method: 'PATCH' }),
    );
  });

  it('throws error when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Not found' });

    await expect(fetchNote('bad-id')).rejects.toThrow('Not found');
  });

  it('createNote propagates error when apiRequest throws (400 response)', async () => {
    const err = Object.assign(new Error('Bad Request'), { status: 400 });
    mockApiRequest.mockRejectedValue(err);

    await expect(createNote({ title: 'X', content: '' })).rejects.toThrow('Bad Request');
  });

  it('deleteNote propagates error when apiRequest throws (404 response)', async () => {
    const err = Object.assign(new Error('Not Found'), { status: 404 });
    mockApiRequest.mockRejectedValue(err);

    await expect(deleteNote('missing-id')).rejects.toThrow('Not Found');
  });

  it('deleteNote calls DELETE /api/notes/:id', async () => {
    mockApiRequest.mockResolvedValue(undefined);

    await deleteNote('n1');

    expect(mockApiRequest).toHaveBeenCalledWith('/api/notes/n1', expect.objectContaining({ method: 'DELETE' }));
  });

  it('fetchNotes includes tags query param when tags provided', async () => {
    mockApiRequest.mockResolvedValue({ success: true, data: notesListResponse });

    await fetchNotes({ page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc', tags: ['t1', 't2'], includeDeleted: false });

    expect(mockApiRequest).toHaveBeenCalledWith(expect.stringContaining('tags=t1%2Ct2'));
  });

  it('searchNotes calls GET /api/search with query params', async () => {
    const searchResponse = { results: [], total: 0, page: 1, limit: 10 };
    mockApiRequest.mockResolvedValue({ success: true, data: searchResponse });

    await searchNotes({ q: 'hello world', page: 1, limit: 10 });

    expect(mockApiRequest).toHaveBeenCalledWith(expect.stringContaining('/api/search?'));
  });

  it('searchNotes throws when API returns success: false', async () => {
    mockApiRequest.mockResolvedValue({ success: false, error: 'Server error' });

    await expect(searchNotes({ q: 'test', page: 1, limit: 10 })).rejects.toThrow('Server error');
  });
});
