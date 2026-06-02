import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NotesList } from './NotesList';
import type { NoteListItem } from '@notepad/shared';

const makeNote = (id: string): NoteListItem => ({
  id,
  userId: 'user-1',
  title: `Note ${id}`,
  tags: [],
  deletedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

function renderList(props: Partial<Parameters<typeof NotesList>[0]> = {}) {
  return render(
    <MemoryRouter>
      <NotesList
        notes={[]}
        isLoading={false}
        isError={false}
        onRetry={vi.fn()}
        {...props}
      />
    </MemoryRouter>,
  );
}

describe('NotesList', () => {
  it('renders a NoteCard for each note in the list', () => {
    renderList({ notes: [makeNote('1'), makeNote('2'), makeNote('3')] });
    expect(screen.getByText('Note 1')).toBeInTheDocument();
    expect(screen.getByText('Note 2')).toBeInTheDocument();
    expect(screen.getByText('Note 3')).toBeInTheDocument();
  });

  it('shows empty state message when notes array is empty', () => {
    renderList({ notes: [] });
    expect(screen.getByText(/no notes found/i)).toBeInTheDocument();
  });

  it('renders loading skeletons while loading', () => {
    renderList({ isLoading: true });
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('shows error message and retry button on error', () => {
    renderList({ isError: true });
    expect(screen.getByText(/failed to load notes/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
