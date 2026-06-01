import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...(actual as object), useNavigate: () => mockNavigate };
});

vi.mock('@/hooks/useNotesList', () => ({
  useNotesList: vi.fn(() => ({
    data: { notes: [], total: 0 },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  })),
}));

vi.mock('@/hooks/useTagsList', () => ({
  useTagsList: vi.fn(() => ({ data: [], isError: false })),
}));

vi.mock('@/store/notesFilterStore', () => ({
  useNotesFilterStore: vi.fn(() => ({
    page: 1,
    limit: 20,
    setFilter: vi.fn(),
    sortBy: 'createdAt',
    sortOrder: 'desc',
    tags: [],
    includeDeleted: false,
  })),
}));

import { NotesListPage } from './NotesListPage';

beforeEach(() => {
  vi.clearAllMocks();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<NotesListPage />} />
        <Route path="/notes/new" element={<div>New Note Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NotesListPage', () => {
  it('renders My Notes heading', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: /my notes/i })).toBeInTheDocument();
  });

  it('renders New Note button', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /new note/i })).toBeInTheDocument();
  });

  it('New Note button navigates to /notes/new', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: /new note/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/notes/new');
  });
});
