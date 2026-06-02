import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NoteCard } from './NoteCard';
import type { NoteListItem } from '@notepad/shared';

const mockNote: NoteListItem = {
  id: 'note-1',
  userId: 'user-1',
  title: 'My Test Note',
  tags: [],
  deletedAt: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-15'),
};

function renderCard(note = mockNote) {
  return render(
    <MemoryRouter>
      <NoteCard note={note} />
    </MemoryRouter>,
  );
}

describe('NoteCard', () => {
  it('renders the note title', () => {
    renderCard();
    expect(screen.getByText('My Test Note')).toBeInTheDocument();
  });

  it('renders updated timestamp', () => {
    renderCard();
    expect(screen.getByText(/updated/i)).toBeInTheDocument();
  });

  it('links to the note detail page', () => {
    renderCard();
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/notes/note-1');
  });

  it('renders tag badges when tags present', () => {
    const withTags = {
      ...mockNote,
      tags: [{ id: 'tag-1', name: 'Work', color: '#6366f1', noteCount: 1, userId: 'u-1', createdAt: new Date(), updatedAt: new Date() }],
    };
    renderCard(withTags);
    expect(screen.getByText('Work')).toBeInTheDocument();
  });

  it('shows Deleted label when note is soft-deleted', () => {
    renderCard({ ...mockNote, deletedAt: new Date() });
    expect(screen.getByText(/deleted/i)).toBeInTheDocument();
  });
});
