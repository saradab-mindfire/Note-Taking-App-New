import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AppError } from '../../lib/app-error.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

vi.mock('../../lib/prisma.js', () => {
  const tag = {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  return { default: { tag } };
});

import prisma from '../../lib/prisma.js';
import { TagsService } from './tags.service.js';

type MockTag = {
  findFirst: ReturnType<typeof vi.fn>;
  findMany: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

const mock = (prisma as unknown as { tag: MockTag }).tag;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const USER_ID = 'user-1';
const TAG_ID = 'tag-1';

const mockTagRow = {
  id: TAG_ID,
  userId: USER_ID,
  name: 'Work',
  color: '#6366f1',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  _count: { notes: 3 },
};

let service: TagsService;

beforeEach(() => {
  vi.clearAllMocks();
  service = new TagsService();
});

// ─── createTag ────────────────────────────────────────────────────────────────

describe('TagsService.createTag', () => {
  it('creates a tag and returns TagResponse', async () => {
    mock.findFirst.mockResolvedValue(null);
    mock.create.mockResolvedValue(mockTagRow);

    const result = await service.createTag(USER_ID, { name: 'Work', color: '#6366f1' });

    expect(mock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: USER_ID, name: 'Work' }),
      }),
    );
    expect(result.id).toBe(TAG_ID);
    expect(result.noteCount).toBe(3);
  });

  it('throws 409 when tag name already exists for user', async () => {
    mock.findFirst.mockResolvedValue(mockTagRow);

    await expect(service.createTag(USER_ID, { name: 'Work', color: '#000' })).rejects.toThrow(
      new AppError(409, 'Tag name already exists'),
    );
    expect(mock.create).not.toHaveBeenCalled();
  });

  it('trims whitespace from tag name before duplicate check', async () => {
    mock.findFirst.mockResolvedValue(null);
    mock.create.mockResolvedValue({ ...mockTagRow, name: 'Work' });

    await service.createTag(USER_ID, { name: '  Work  ', color: '#000' });

    expect(mock.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ name: expect.objectContaining({ equals: 'Work' }) }) }),
    );
  });
});

// ─── listTags ─────────────────────────────────────────────────────────────────

describe('TagsService.listTags', () => {
  it('returns all tags for a user with note count', async () => {
    mock.findMany.mockResolvedValue([mockTagRow]);

    const result = await service.listTags(USER_ID);

    expect(mock.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: USER_ID } }),
    );
    expect(result).toHaveLength(1);
    expect(result[0]!.noteCount).toBe(3);
  });

  it('returns empty array when user has no tags', async () => {
    mock.findMany.mockResolvedValue([]);

    const result = await service.listTags(USER_ID);

    expect(result).toEqual([]);
  });
});

// ─── updateTag ────────────────────────────────────────────────────────────────

describe('TagsService.updateTag', () => {
  it('updates tag name and returns updated TagResponse', async () => {
    mock.findFirst
      .mockResolvedValueOnce(mockTagRow) // ownership check
      .mockResolvedValueOnce(null); // duplicate name check
    mock.update.mockResolvedValue({ ...mockTagRow, name: 'Personal' });

    const result = await service.updateTag(USER_ID, TAG_ID, { name: 'Personal' });

    expect(mock.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: TAG_ID },
        data: { name: 'Personal' },
      }),
    );
    expect(result.name).toBe('Personal');
  });

  it('throws 404 when tag not found or not owned by user', async () => {
    mock.findFirst.mockResolvedValueOnce(null);

    await expect(service.updateTag(USER_ID, TAG_ID, { name: 'X' })).rejects.toThrow(
      new AppError(404, 'Tag not found'),
    );
  });

  it('throws 409 when new name conflicts with another existing tag', async () => {
    mock.findFirst
      .mockResolvedValueOnce(mockTagRow) // ownership check
      .mockResolvedValueOnce({ ...mockTagRow, id: 'tag-other', name: 'personal' }); // duplicate

    await expect(service.updateTag(USER_ID, TAG_ID, { name: 'personal' })).rejects.toThrow(
      new AppError(409, 'Tag name already exists'),
    );
    expect(mock.update).not.toHaveBeenCalled();
  });
});

// ─── deleteTag ────────────────────────────────────────────────────────────────

describe('TagsService.deleteTag', () => {
  it('deletes the tag when found and owned by user', async () => {
    mock.findFirst.mockResolvedValue(mockTagRow);
    mock.delete.mockResolvedValue(mockTagRow);

    await service.deleteTag(USER_ID, TAG_ID);

    expect(mock.delete).toHaveBeenCalledWith({ where: { id: TAG_ID } });
  });

  it('throws 404 when tag not found or not owned', async () => {
    mock.findFirst.mockResolvedValue(null);

    await expect(service.deleteTag(USER_ID, TAG_ID)).rejects.toThrow(
      new AppError(404, 'Tag not found'),
    );
    expect(mock.delete).not.toHaveBeenCalled();
  });
});
