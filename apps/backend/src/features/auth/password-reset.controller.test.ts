import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response } from 'express';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

vi.mock('../../lib/prisma.js', () => {
  const user = { findUnique: vi.fn(), update: vi.fn() };
  const passwordResetOtp = {
    upsert: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  };
  return { default: { user, passwordResetOtp } };
});

vi.mock('../../lib/password.js', () => ({
  hashPassword: vi.fn().mockResolvedValue('hashed-new-password'),
}));

import prisma from '../../lib/prisma.js';
import { forgotPassword, resetPassword } from './password-reset.controller.js';

type MockUser = { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
type MockOtp = {
  upsert: ReturnType<typeof vi.fn>;
  findUnique: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
};

const mockUser = (prisma as unknown as { user: MockUser }).user;
const mockOtp = (prisma as unknown as { passwordResetOtp: MockOtp }).passwordResetOtp;

// ─── Helper: fake req/res ─────────────────────────────────────────────────────

function makeReqRes(body: unknown) {
  const req = { body } as Request;
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return { req, res };
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const EMAIL = 'alice@example.com';
const VALID_OTP = '123456';

const userRow = { id: 'user-1', email: EMAIL, passwordHash: 'old-hash' };

const validOtpRecord = {
  email: EMAIL,
  code: VALID_OTP,
  expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min in future
  usedAt: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

// ─── forgotPassword ───────────────────────────────────────────────────────────

describe('forgotPassword controller', () => {
  it('200 — upserts OTP when user exists', async () => {
    mockUser.findUnique.mockResolvedValue(userRow);
    mockOtp.upsert.mockResolvedValue({});

    const { req, res } = makeReqRes({ email: EMAIL });
    await forgotPassword(req, res);

    expect(mockOtp.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: EMAIL },
        create: expect.objectContaining({ email: EMAIL }),
      }),
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it('200 — returns 200 even when user not found (prevent enumeration)', async () => {
    mockUser.findUnique.mockResolvedValue(null);

    const { req, res } = makeReqRes({ email: 'nobody@example.com' });
    await forgotPassword(req, res);

    expect(mockOtp.upsert).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it('400 — returns validation error for invalid email format', async () => {
    const { req, res } = makeReqRes({ email: 'not-an-email' });
    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect((res.json as ReturnType<typeof vi.fn>).mock.calls[0][0]).toMatchObject({ success: false });
  });
});

// ─── resetPassword ────────────────────────────────────────────────────────────

describe('resetPassword controller', () => {
  it('200 — updates password and marks OTP used when valid', async () => {
    mockOtp.findUnique.mockResolvedValue(validOtpRecord);
    mockUser.update.mockResolvedValue({});
    mockOtp.update.mockResolvedValue({});

    const { req, res } = makeReqRes({ email: EMAIL, otp: VALID_OTP, newPassword: 'NewPass123!' });
    await resetPassword(req, res);

    expect(mockUser.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: EMAIL },
        data: { passwordHash: 'hashed-new-password' },
      }),
    );
    expect(mockOtp.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: EMAIL },
        data: { usedAt: expect.any(Date) },
      }),
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it('400 — rejects expired OTP', async () => {
    mockOtp.findUnique.mockResolvedValue({
      ...validOtpRecord,
      expiresAt: new Date(Date.now() - 1000),
    });

    const { req, res } = makeReqRes({ email: EMAIL, otp: VALID_OTP, newPassword: 'NewPass123!' });
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockUser.update).not.toHaveBeenCalled();
  });

  it('400 — rejects wrong OTP code', async () => {
    mockOtp.findUnique.mockResolvedValue({ ...validOtpRecord, code: '999999' });

    const { req, res } = makeReqRes({ email: EMAIL, otp: '123456', newPassword: 'NewPass123!' });
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockUser.update).not.toHaveBeenCalled();
  });

  it('400 — rejects already-used OTP', async () => {
    mockOtp.findUnique.mockResolvedValue({
      ...validOtpRecord,
      usedAt: new Date(),
    });

    const { req, res } = makeReqRes({ email: EMAIL, otp: VALID_OTP, newPassword: 'NewPass123!' });
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockUser.update).not.toHaveBeenCalled();
  });

  it('400 — rejects when OTP record not found', async () => {
    mockOtp.findUnique.mockResolvedValue(null);

    const { req, res } = makeReqRes({ email: EMAIL, otp: VALID_OTP, newPassword: 'NewPass123!' });
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockUser.update).not.toHaveBeenCalled();
  });

  it('400 — returns validation error for invalid request body', async () => {
    const { req, res } = makeReqRes({ email: 'not-email', otp: '12', newPassword: 'x' });
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect((res.json as ReturnType<typeof vi.fn>).mock.calls[0][0]).toMatchObject({ success: false });
  });
});
