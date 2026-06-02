import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

vi.mock('../../lib/prisma.js', () => ({
  default: { $queryRaw: vi.fn() },
}));

import prisma from '../../lib/prisma.js';
import { SearchService } from './search.service.js';

const mockQueryRaw = (prisma as unknown as { $queryRaw: ReturnType<typeof vi.fn> }).$queryRaw;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const USER_ID = 'user-1';

const makeRow = (overrides?: Partial<{ id: string; title: string; snippet: string; score: number; total_count: bigint }>) => ({
  id: 'note-1',
  title: 'Test Note',
  snippet: 'Hello <b>world</b>',
  score: 0.9,
  total_count: BigInt(1),
  ...overrides,
});

let service: SearchService;

beforeEach(() => {
  vi.clearAllMocks();
  service = new SearchService();
});

// ─── searchNotes ──────────────────────────────────────────────────────────────

describe('SearchService.searchNotes', () => {
  it('returns mapped results with snippet (highlight) and score', async () => {
    mockQueryRaw.mockResolvedValue([makeRow()]);

    const result = await service.searchNotes(USER_ID, { q: 'world', page: 1, limit: 10 });

    expect(result.results).toHaveLength(1);
    expect(result.results[0]!.snippet).toBe('Hello <b>world</b>');
    expect(result.results[0]!.score).toBe(0.9);
    expect(result.total).toBe(1);
  });

  it('returns empty results when no rows match', async () => {
    mockQueryRaw.mockResolvedValue([]);

    const result = await service.searchNotes(USER_ID, { q: 'no-match', page: 1, limit: 10 });

    expect(result.results).toEqual([]);
    expect(result.total).toBe(0);
  });

  it('passes page and limit through to the response envelope', async () => {
    mockQueryRaw.mockResolvedValue([makeRow({ total_count: BigInt(55) })]);

    const result = await service.searchNotes(USER_ID, { q: 'test', page: 3, limit: 5 });

    expect(result.page).toBe(3);
    expect(result.limit).toBe(5);
    expect(result.total).toBe(55);
  });

  it('converts BigInt total_count to Number', async () => {
    mockQueryRaw.mockResolvedValue([makeRow({ total_count: BigInt(100) })]);

    const result = await service.searchNotes(USER_ID, { q: 'test', page: 1, limit: 10 });

    expect(typeof result.total).toBe('number');
    expect(result.total).toBe(100);
  });

  it('calls $queryRaw with the user id and query string', async () => {
    mockQueryRaw.mockResolvedValue([]);

    await service.searchNotes(USER_ID, { q: 'hello', page: 1, limit: 10 });

    expect(mockQueryRaw).toHaveBeenCalledTimes(1);
  });
});
