import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockOnRestore = vi.fn();

vi.mock('@/hooks/useVersionList', () => ({
  useVersionList: vi.fn(() => ({
    data: null,
    isLoading: true,
    isError: false,
    refetch: vi.fn(),
  })),
}));

import { VersionHistoryDrawer } from './VersionHistoryDrawer';
import { useVersionList } from '@/hooks/useVersionList';

const mockUseVersionList = useVersionList as ReturnType<typeof vi.fn>;

const mockVersions = [
  { id: 'v-1', noteId: 'note-1', title: 'Version A', content: 'Content A', createdAt: new Date('2026-01-01') },
  { id: 'v-2', noteId: 'note-1', title: 'Version B', content: 'Content B', createdAt: new Date('2026-01-02') },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockOnRestore.mockReset();
});

function renderDrawer(open = true) {
  return render(
    <VersionHistoryDrawer
      noteId="note-1"
      open={open}
      onClose={vi.fn()}
      isSaving={false}
      isRestoring={false}
      restoreError={null}
      onRestore={mockOnRestore}
    />,
  );
}

describe('VersionHistoryDrawer', () => {
  it('renders loading skeletons while versions are loading', () => {
    renderDrawer();
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders version list items when versions are loaded', () => {
    mockUseVersionList.mockReturnValue({
      data: { versions: mockVersions, total: 2, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderDrawer();
    expect(screen.getByText('Version A')).toBeInTheDocument();
    expect(screen.getByText('Version B')).toBeInTheDocument();
  });

  it('shows Restore button after selecting a version', async () => {
    mockUseVersionList.mockReturnValue({
      data: { versions: mockVersions, total: 2, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderDrawer();
    await userEvent.click(screen.getByText('Version A'));
    expect(screen.getByRole('button', { name: /restore this version/i })).toBeInTheDocument();
  });

  it('opens confirmation dialog when Restore button is clicked', async () => {
    mockUseVersionList.mockReturnValue({
      data: { versions: mockVersions, total: 2, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderDrawer();
    await userEvent.click(screen.getByText('Version A'));
    await userEvent.click(screen.getByRole('button', { name: /restore this version/i }));
    expect(screen.getByText(/restore this version\?/i)).toBeInTheDocument();
  });

  it('calls onRestore and closes dialog when Restore is confirmed', async () => {
    mockUseVersionList.mockReturnValue({
      data: { versions: mockVersions, total: 2, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderDrawer();
    await userEvent.click(screen.getByText('Version A'));
    await userEvent.click(screen.getByRole('button', { name: /restore this version/i }));
    await userEvent.click(screen.getAllByRole('button', { name: /^restore$/i })[0]!);
    expect(mockOnRestore).toHaveBeenCalledWith('v-1');
    expect(screen.queryByText(/restore this version\?/i)).not.toBeInTheDocument();
  });

  it('dialog does not reappear after confirmation', async () => {
    mockUseVersionList.mockReturnValue({
      data: { versions: mockVersions, total: 2, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderDrawer();
    await userEvent.click(screen.getByText('Version A'));
    await userEvent.click(screen.getByRole('button', { name: /restore this version/i }));
    await userEvent.click(screen.getAllByRole('button', { name: /^restore$/i })[0]!);
    expect(screen.queryByText(/restore this version\?/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^restore$/i })).not.toBeInTheDocument();
  });
});
