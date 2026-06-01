import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockSetFilter = vi.fn();

vi.mock('@/store/notesFilterStore', () => ({
  useNotesFilterStore: vi.fn(() => ({ setFilter: mockSetFilter })),
}));

import { NotesPagination } from './NotesPagination';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('NotesPagination', () => {
  it('renders null when total fits on a single page', () => {
    const { container } = render(<NotesPagination total={10} limit={20} page={1} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders page info when multiple pages exist', () => {
    render(<NotesPagination total={50} limit={20} page={2} />);
    expect(screen.getByText(/page 2 of 3/i)).toBeInTheDocument();
  });

  it('next-page button calls setFilter with page+1', async () => {
    render(<NotesPagination total={50} limit={20} page={1} />);
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(mockSetFilter).toHaveBeenCalledWith({ page: 2 });
  });

  it('previous-page button is disabled on first page', () => {
    render(<NotesPagination total={50} limit={20} page={1} />);
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();
  });

  it('next-page button is disabled on last page', () => {
    render(<NotesPagination total={50} limit={20} page={3} />);
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled();
  });
});
