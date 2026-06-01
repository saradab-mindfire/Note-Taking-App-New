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

const mockUseNoteEditor = useNoteEditor as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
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
});
