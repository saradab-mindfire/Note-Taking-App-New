import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('@tiptap/react', () => ({
  EditorContent: () => <div data-testid="editor-content" />,
  useEditor: vi.fn(() => null),
}));

const mockSave = vi.fn();

vi.mock('@/hooks/useNote', () => ({
  useNote: vi.fn(() => ({
    data: null,
    isLoading: true,
    isError: false,
    error: null,
    refetch: vi.fn(),
  })),
}));

vi.mock('@/hooks/useTagsList', () => ({
  useTagsList: vi.fn(() => ({ data: [], isError: false })),
}));

vi.mock('@/hooks/useNoteEditor', () => ({
  useNoteEditor: vi.fn(() => ({
    editor: null,
    title: 'Test Note',
    setTitle: vi.fn(),
    tagIds: [],
    setTagIds: vi.fn(),
    titleError: null,
    saveStatus: 'idle' as const,
    isSaving: false,
    save: mockSave,
  })),
}));

vi.mock('@/hooks/useRestoreVersion', () => ({
  useRestoreVersion: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  })),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(() => ({ logout: vi.fn() })),
}));

vi.mock('@/components/notes/ShareModal', () => ({
  ShareModal: () => null,
}));

vi.mock('@/components/notes/VersionHistoryDrawer', () => ({
  VersionHistoryDrawer: () => null,
}));

import { NoteEditorPage } from './NoteEditorPage';
import { useNoteEditor } from '@/hooks/useNoteEditor';
import { useNote } from '@/hooks/useNote';
import { useTagsList } from '@/hooks/useTagsList';

const mockUseNote = useNote as ReturnType<typeof vi.fn>;
const mockUseTagsList = useTagsList as ReturnType<typeof vi.fn>;

const mockUseNoteEditor = useNoteEditor as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  mockUseNote.mockReturnValue({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() });
  mockUseTagsList.mockReturnValue({ data: [], isError: false });
  mockUseNoteEditor.mockReturnValue({
    editor: null,
    title: 'Test Note',
    setTitle: vi.fn(),
    tagIds: [],
    setTagIds: vi.fn(),
    titleError: null,
    saveStatus: 'idle' as const,
    isSaving: false,
    save: mockSave,
  });
});

function renderPage(noteId?: string) {
  const path = noteId ? `/notes/${noteId}` : '/notes/new';
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/notes/new" element={<NoteEditorPage />} />
        <Route path="/notes/:id" element={<NoteEditorPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NoteEditorPage', () => {
  it('renders Save button', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  it('shows "Saving…" status when saveStatus is saving', () => {
    mockUseNoteEditor.mockReturnValue({
      editor: null,
      title: '',
      setTitle: vi.fn(),
      tagIds: [],
      setTagIds: vi.fn(),
      titleError: null,
      saveStatus: 'saving' as const,
      isSaving: true,
      save: mockSave,
    });
    renderPage();
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
  });

  it('shows "Error saving" status when saveStatus is error', () => {
    mockUseNoteEditor.mockReturnValue({
      editor: null,
      title: '',
      setTitle: vi.fn(),
      tagIds: [],
      setTagIds: vi.fn(),
      titleError: null,
      saveStatus: 'error' as const,
      isSaving: false,
      save: mockSave,
    });
    renderPage();
    expect(screen.getByText(/error saving/i)).toBeInTheDocument();
  });

  it('shows loading skeleton in edit mode when note is loading', () => {
    mockUseNote.mockReturnValue({ data: null, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderPage('note-1');
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('shows error message and retry button when note fails to load in edit mode', () => {
    mockUseNote.mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      error: Object.assign(new Error('Not found'), { status: 404 }),
      refetch: vi.fn(),
    });
    renderPage('note-1');
    expect(screen.getByText(/note not found/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('shows Share and History buttons in edit mode', () => {
    renderPage('note-1');
    expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /history/i })).toBeInTheDocument();
  });

  it('does not show Share or History buttons on new note route', () => {
    renderPage();
    expect(screen.queryByRole('button', { name: /share/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /history/i })).not.toBeInTheDocument();
  });

  it('shows tags unavailable message when tag fetch errors', () => {
    mockUseTagsList.mockReturnValue({ data: [], isError: true });
    renderPage('note-1');
    expect(screen.getByText(/tags unavailable/i)).toBeInTheDocument();
  });

  it('renders tag buttons when tags are available', () => {
    mockUseTagsList.mockReturnValue({
      data: [{ id: 't1', name: 'Work', color: '#6366f1', userId: 'u1', createdAt: new Date(), updatedAt: new Date() }],
      isError: false,
    });
    renderPage('note-1');
    expect(screen.getByRole('button', { name: /work/i })).toBeInTheDocument();
  });

  it('shows "Saved" status label when saveStatus is saved', () => {
    mockUseNoteEditor.mockReturnValue({
      editor: null,
      title: 'Test Note',
      setTitle: vi.fn(),
      tagIds: [],
      setTagIds: vi.fn(),
      titleError: null,
      saveStatus: 'saved' as const,
      isSaving: false,
      save: mockSave,
    });
    renderPage('note-1');
    expect(screen.getByText(/^saved$/i)).toBeInTheDocument();
  });
});
