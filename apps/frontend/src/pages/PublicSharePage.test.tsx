import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';

vi.mock('@tiptap/react', () => ({
  EditorContent: () => <div data-testid="editor-content" />,
  useEditor: vi.fn(() => null),
}));
vi.mock('@tiptap/starter-kit', () => ({ default: {} }));

vi.mock('@/services/sharing.service', () => ({
  fetchShareLinks: vi.fn(),
  createShareLink: vi.fn(),
  revokeShareLink: vi.fn(),
  fetchPublicNote: vi.fn(),
}));

import { fetchPublicNote } from '@/services/sharing.service';
import { PublicSharePage } from './PublicSharePage';

const mockFetchPublicNote = fetchPublicNote as ReturnType<typeof vi.fn>;

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

function renderPage(token = 'tok123') {
  const Wrapper = createWrapper();
  return render(
    <Wrapper>
      <MemoryRouter initialEntries={[`/share/${token}`]}>
        <Routes>
          <Route path="/share/:token" element={<PublicSharePage />} />
        </Routes>
      </MemoryRouter>
    </Wrapper>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PublicSharePage', () => {
  it('shows error message when share link is not found (404)', async () => {
    const err = Object.assign(new Error('Not found'), { status: 404 });
    mockFetchPublicNote.mockRejectedValue(err);

    renderPage();

    expect(await screen.findByText(/share link not found/i)).toBeInTheDocument();
  });

  it('shows error message when share link is expired (403)', async () => {
    const err = Object.assign(new Error('This share link has expired'), { status: 403 });
    mockFetchPublicNote.mockRejectedValue(err);

    renderPage();

    expect(await screen.findByText(/expired/i)).toBeInTheDocument();
  });

  it('renders note title and content when share is valid', async () => {
    mockFetchPublicNote.mockResolvedValue({ title: 'Shared Note', content: '', createdAt: new Date() });

    renderPage();

    expect(await screen.findByText('Shared Note')).toBeInTheDocument();
  });

  it('shows loading skeleton while fetching', () => {
    mockFetchPublicNote.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('shows revoked error message when share link is revoked (403)', async () => {
    const err = Object.assign(new Error('Link has been revoked'), { status: 403 });
    mockFetchPublicNote.mockRejectedValue(err);

    renderPage();

    expect(await screen.findByText(/revoked/i)).toBeInTheDocument();
  });

  it('shows note unavailable message when note is deleted (403)', async () => {
    const err = Object.assign(new Error('Note is no longer available'), { status: 403 });
    mockFetchPublicNote.mockRejectedValue(err);

    renderPage();

    expect(await screen.findByText(/no longer available/i)).toBeInTheDocument();
  });

  it('shows generic error message for unexpected errors', async () => {
    mockFetchPublicNote.mockRejectedValue(new Error('Network error'));

    renderPage();

    expect(await screen.findByText(/failed to load/i)).toBeInTheDocument();
  });

  it('renders article element containing note title on success', async () => {
    mockFetchPublicNote.mockResolvedValue({
      title: 'Published Note',
      content: '{}',
      createdAt: new Date(),
      updatedAt: new Date(),
      viewCount: 3,
    });

    renderPage();

    expect(await screen.findByText('Published Note')).toBeInTheDocument();
    expect(document.querySelector('article')).toBeInTheDocument();
  });
});
