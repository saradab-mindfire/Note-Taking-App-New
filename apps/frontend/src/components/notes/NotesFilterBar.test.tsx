import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockSetFilter = vi.fn();

vi.mock('@/store/notesFilterStore', () => ({
  useNotesFilterStore: vi.fn(() => ({
    sortBy: 'createdAt',
    sortOrder: 'desc',
    tags: [],
    includeDeleted: false,
    setFilter: mockSetFilter,
  })),
}));

import { NotesFilterBar } from './NotesFilterBar';
import type { TagResponse } from '@notepad/shared';

const mockTag: TagResponse = {
  id: 'tag-1',
  userId: 'user-1',
  name: 'Work',
  color: '#6366f1',
  noteCount: 2,
  createdAt: new Date(),
  updatedAt: new Date(),
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('NotesFilterBar', () => {
  it('renders sort-by select', () => {
    render(<NotesFilterBar tags={[]} tagsError={false} />);
    expect(screen.getByLabelText('Sort')).toBeInTheDocument();
  });

  it('calls setFilter when sort-by changes', async () => {
    render(<NotesFilterBar tags={[]} tagsError={false} />);
    await userEvent.selectOptions(screen.getByLabelText('Sort'), 'title');
    expect(mockSetFilter).toHaveBeenCalledWith({ sortBy: 'title' });
  });

  it('renders tag filter buttons when tags are provided', () => {
    render(<NotesFilterBar tags={[mockTag]} tagsError={false} />);
    expect(screen.getByText('Work')).toBeInTheDocument();
  });

  it('calls setFilter when a tag is toggled on', async () => {
    render(<NotesFilterBar tags={[mockTag]} tagsError={false} />);
    await userEvent.click(screen.getByText('Work'));
    expect(mockSetFilter).toHaveBeenCalledWith({ tags: ['tag-1'] });
  });

  it('shows tags unavailable message on error', () => {
    render(<NotesFilterBar tags={[]} tagsError={true} />);
    expect(screen.getByText(/tags unavailable/i)).toBeInTheDocument();
  });
});
