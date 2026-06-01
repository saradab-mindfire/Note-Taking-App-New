import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockCreateMutate = vi.fn();
const mockRevokeMutate = vi.fn();

vi.mock('@/hooks/useShareLinks', () => ({
  useShareLinks: vi.fn(() => ({
    data: [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  })),
}));

vi.mock('@/hooks/useCreateShareLink', () => ({
  useCreateShareLink: vi.fn(() => ({
    mutate: mockCreateMutate,
    isPending: false,
    isError: false,
    error: null,
  })),
}));

vi.mock('@/hooks/useRevokeShareLink', () => ({
  useRevokeShareLink: vi.fn(() => ({
    mutate: mockRevokeMutate,
    isPending: false,
    isError: false,
  })),
}));

import { ShareModal } from './ShareModal';
import { useShareLinks } from '@/hooks/useShareLinks';

const mockUseShareLinks = useShareLinks as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  mockUseShareLinks.mockReturnValue({ data: [], isLoading: false, isError: false, refetch: vi.fn() });
  Object.defineProperty(navigator, 'clipboard', {
    writable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});

function renderModal(open = true) {
  return render(<ShareModal noteId="note-1" open={open} onOpenChange={vi.fn()} />);
}

describe('ShareModal', () => {
  it('renders Generate link button when no links exist', () => {
    renderModal();
    expect(screen.getByRole('button', { name: /generate link/i })).toBeInTheDocument();
  });

  it('shows no active share links message when list is empty', () => {
    renderModal();
    expect(screen.getByText(/no active share links/i)).toBeInTheDocument();
  });

  it('calls createShareLink mutate when Generate link is clicked', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: /generate link/i }));
    expect(mockCreateMutate).toHaveBeenCalledWith(
      expect.objectContaining({ expiresAt: undefined }),
      expect.any(Object),
    );
  });

  it('shows Copy and Revoke buttons when an active link exists', () => {
    const expiresAt = new Date(Date.now() + 86400000);
    mockUseShareLinks.mockReturnValue({
      data: [{
        token: 'tok123',
        shareUrl: 'http://localhost/share/tok123',
        expiresAt,
        revokedAt: null,
        viewCount: 5,
        createdAt: new Date(),
      }],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderModal();
    expect(screen.getByRole('button', { name: /copy/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /revoke/i })).toBeInTheDocument();
  });

  it('calls clipboard.writeText when Copy is clicked', async () => {
    mockUseShareLinks.mockReturnValue({
      data: [{
        token: 'tok123',
        shareUrl: 'http://localhost/share/tok123',
        expiresAt: null,
        revokedAt: null,
        viewCount: 0,
        createdAt: new Date(),
      }],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: /copy/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('http://localhost/share/tok123');
  });

  it('calls revokeShareLink mutate when Revoke is clicked', async () => {
    mockUseShareLinks.mockReturnValue({
      data: [{
        token: 'tok123',
        shareUrl: 'http://localhost/share/tok123',
        expiresAt: null,
        revokedAt: null,
        viewCount: 0,
        createdAt: new Date(),
      }],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: /revoke/i }));
    expect(mockRevokeMutate).toHaveBeenCalledWith('tok123');
  });

  it('displays expiry date when link has expiresAt', () => {
    const expiresAt = new Date('2027-01-01');
    mockUseShareLinks.mockReturnValue({
      data: [{
        token: 'tok123',
        shareUrl: 'http://localhost/share/tok123',
        expiresAt,
        revokedAt: null,
        viewCount: 0,
        createdAt: new Date(),
      }],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderModal();
    expect(screen.getByText(/expires/i)).toBeInTheDocument();
  });
});
