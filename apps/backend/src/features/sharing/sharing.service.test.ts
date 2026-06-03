import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AppError } from '../../lib/app-error.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

vi.mock('../../lib/prisma.js', () => {
  const note = { findFirst: vi.fn() };
  const sharedLink = {
    create: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  };
  return { default: { note, sharedLink } };
});

import prisma from '../../lib/prisma.js';
import { SharingService } from './sharing.service.js';

type MockNote = { findFirst: ReturnType<typeof vi.fn> };
type MockSharedLink = {
  create: ReturnType<typeof vi.fn>;
  findUnique: ReturnType<typeof vi.fn>;
  findMany: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
};

const mockNote = (prisma as unknown as { note: MockNote }).note;
const mockSharedLink = (prisma as unknown as { sharedLink: MockSharedLink }).sharedLink;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const USER_ID = 'user-1';
const OTHER_USER = 'user-2';
const NOTE_ID = 'note-1';
const TOKEN = 'a'.repeat(64);

const noteRow = {
  id: NOTE_ID,
  userId: USER_ID,
  title: 'Test',
  content: 'Hello',
  deletedAt: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const linkRow = {
  id: 'link-1',
  noteId: NOTE_ID,
  token: TOKEN,
  expiresAt: null,
  revokedAt: null,
  viewCount: 0,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  note: noteRow,
};

let service: SharingService;

beforeEach(() => {
  vi.clearAllMocks();
  service = new SharingService();
});

// ─── generateShareLink ────────────────────────────────────────────────────────

describe('SharingService.generateShareLink', () => {
  it('creates a share link and returns token and shareUrl', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.create.mockResolvedValue(linkRow);

    const result = await service.generateShareLink(USER_ID, NOTE_ID, {});

    expect(mockSharedLink.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ noteId: NOTE_ID }) }),
    );
    expect(result.token).toBeTruthy();
    expect(result.shareUrl).toContain('/share/');
    expect(result.expiresAt).toBeNull();
  });

  it('throws 404 when note not found', async () => {
    mockNote.findFirst.mockResolvedValue(null);

    await expect(service.generateShareLink(USER_ID, NOTE_ID, {})).rejects.toThrow(
      new AppError(404, 'Note not found'),
    );
  });

  it('throws 403 when user does not own the note', async () => {
    mockNote.findFirst.mockResolvedValue({ ...noteRow, userId: OTHER_USER });

    await expect(service.generateShareLink(USER_ID, NOTE_ID, {})).rejects.toThrow(
      new AppError(403, 'Forbidden'),
    );
  });

  it('stores expiresAt when provided', async () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.create.mockResolvedValue({ ...linkRow, expiresAt: new Date(future) });

    const result = await service.generateShareLink(USER_ID, NOTE_ID, { expiresAt: future });

    expect(result.expiresAt).not.toBeNull();
  });
});

// ─── revokeShareLink ──────────────────────────────────────────────────────────

describe('SharingService.revokeShareLink', () => {
  it('sets revokedAt on the share link', async () => {
    mockSharedLink.findUnique.mockResolvedValue(linkRow);
    mockSharedLink.update.mockResolvedValue({ ...linkRow, revokedAt: new Date() });

    await service.revokeShareLink(USER_ID, TOKEN);

    expect(mockSharedLink.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { token: TOKEN },
        data: { revokedAt: expect.any(Date) },
      }),
    );
  });

  it('throws 404 when token not found', async () => {
    mockSharedLink.findUnique.mockResolvedValue(null);

    await expect(service.revokeShareLink(USER_ID, TOKEN)).rejects.toThrow(
      new AppError(404, 'Share link not found'),
    );
  });

  it('throws 403 when user does not own the linked note', async () => {
    mockSharedLink.findUnique.mockResolvedValue({ ...linkRow, note: { ...noteRow, userId: OTHER_USER } });

    await expect(service.revokeShareLink(USER_ID, TOKEN)).rejects.toThrow(
      new AppError(403, 'Forbidden'),
    );
  });
});

// ─── getPublicNote ────────────────────────────────────────────────────────────

describe('SharingService.getPublicNote', () => {
  it('returns note data and increments viewCount on valid token', async () => {
    mockSharedLink.findUnique.mockResolvedValue(linkRow);
    mockSharedLink.update.mockResolvedValue({ ...linkRow, viewCount: 1 });

    const result = await service.getPublicNote(TOKEN);

    expect(mockSharedLink.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { viewCount: { increment: 1 } } }),
    );
    expect(result.viewCount).toBe(1);
    expect(result.title).toBe('Test');
  });

  it('throws 404 when token does not exist', async () => {
    mockSharedLink.findUnique.mockResolvedValue(null);

    await expect(service.getPublicNote(TOKEN)).rejects.toThrow(new AppError(404, 'Share link not found'));
  });

  it('throws 403 when link has been revoked', async () => {
    mockSharedLink.findUnique.mockResolvedValue({ ...linkRow, revokedAt: new Date() });

    await expect(service.getPublicNote(TOKEN)).rejects.toThrow(new AppError(403, 'Link has been revoked'));
  });

  it('throws 403 when link has expired', async () => {
    const past = new Date(Date.now() - 1000);
    mockSharedLink.findUnique.mockResolvedValue({ ...linkRow, expiresAt: past });

    await expect(service.getPublicNote(TOKEN)).rejects.toThrow(new AppError(403, 'Link has expired'));
  });

  it('throws 403 when note is soft-deleted', async () => {
    mockSharedLink.findUnique.mockResolvedValue({
      ...linkRow,
      note: { ...noteRow, deletedAt: new Date() },
    });

    await expect(service.getPublicNote(TOKEN)).rejects.toThrow(new AppError(403, 'Note is no longer available'));
  });

  it('succeeds when expiresAt is in the future', async () => {
    const future = new Date(Date.now() + 86400000);
    mockSharedLink.findUnique.mockResolvedValue({ ...linkRow, expiresAt: future });
    mockSharedLink.update.mockResolvedValue({ ...linkRow, expiresAt: future, viewCount: 1 });

    const result = await service.getPublicNote(TOKEN);

    expect(result.title).toBe('Test');
    expect(result.viewCount).toBe(1);
  });

  it('reports revoked before expired when both conditions are true', async () => {
    const past = new Date(Date.now() - 1000);
    mockSharedLink.findUnique.mockResolvedValue({ ...linkRow, revokedAt: past, expiresAt: past });

    await expect(service.getPublicNote(TOKEN)).rejects.toThrow(new AppError(403, 'Link has been revoked'));
  });
});

// ─── SharingService.listShareLinks ────────────────────────────────────────────

describe('SharingService.listShareLinks', () => {
  it('returns mapped links for note owner', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.findMany.mockResolvedValue([linkRow]);

    const result = await service.listShareLinks(USER_ID, NOTE_ID);

    expect(result).toHaveLength(1);
    expect(result[0].token).toBe(TOKEN);
    expect(result[0].shareUrl).toContain(`/share/${TOKEN}`);
    expect(result[0].viewCount).toBe(0);
  });

  it('queries only non-revoked links', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.findMany.mockResolvedValue([]);

    await service.listShareLinks(USER_ID, NOTE_ID);

    expect(mockSharedLink.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ revokedAt: null }) }),
    );
  });

  it('returns empty array when no active links exist', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.findMany.mockResolvedValue([]);

    const result = await service.listShareLinks(USER_ID, NOTE_ID);

    expect(result).toEqual([]);
  });

  it('throws 404 when note not found', async () => {
    mockNote.findFirst.mockResolvedValue(null);

    await expect(service.listShareLinks(USER_ID, NOTE_ID)).rejects.toThrow(new AppError(404, 'Note not found'));
  });

  it('throws 403 when user does not own the note', async () => {
    mockNote.findFirst.mockResolvedValue({ ...noteRow, userId: OTHER_USER });

    await expect(service.listShareLinks(USER_ID, NOTE_ID)).rejects.toThrow(new AppError(403, 'Forbidden'));
  });
});

// ─── Token and URL shape ──────────────────────────────────────────────────────

describe('SharingService.generateShareLink — token and URL shape', () => {
  it('token is 64-char lowercase hex', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.create.mockResolvedValue(linkRow);

    const result = await service.generateShareLink(USER_ID, NOTE_ID, {});

    expect(result.token).toMatch(/^[0-9a-f]{64}$/);
  });

  it('shareUrl is FRONTEND_URL + /share/ + token', async () => {
    mockNote.findFirst.mockResolvedValue(noteRow);
    mockSharedLink.create.mockResolvedValue(linkRow);

    const result = await service.generateShareLink(USER_ID, NOTE_ID, {});

    expect(result.shareUrl).toBe(`http://localhost:5173/share/${result.token}`);
  });
});
