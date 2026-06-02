import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const mockUseSearchNotes = vi.fn();

vi.mock('@/hooks/useSearchNotes', () => ({
  useSearchNotes: (params: unknown) => mockUseSearchNotes(params),
}));

import { SearchPage } from './SearchPage';

beforeEach(() => {
  vi.clearAllMocks();
  mockUseSearchNotes.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null });
});

function renderPage(query = '') {
  const path = query ? `/search?q=${encodeURIComponent(query)}` : '/search';
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/search" element={<SearchPage />} />
        <Route path="/login" element={<div>Login</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SearchPage', () => {
  it('renders Search Notes heading and input', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: /search notes/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search notes/i)).toBeInTheDocument();
  });

  it('shows loading skeleton when query is set and isLoading is true', () => {
    mockUseSearchNotes.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null });
    renderPage('hello');
    expect(screen.getByLabelText(/loading results/i)).toBeInTheDocument();
  });

  it('renders one result item per search result', () => {
    mockUseSearchNotes.mockReturnValue({
      data: {
        results: [
          { id: 'n1', title: 'Result One', snippet: 'snippet one', score: 0.9 },
          { id: 'n2', title: 'Result Two', snippet: 'snippet two', score: 0.8 },
        ],
        total: 2,
        page: 1,
        limit: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
    });
    renderPage('test');
    expect(screen.getByText('Result One')).toBeInTheDocument();
    expect(screen.getByText('Result Two')).toBeInTheDocument();
  });

  it('renders snippet HTML in result items', () => {
    mockUseSearchNotes.mockReturnValue({
      data: {
        results: [{ id: 'n1', title: 'Note', snippet: 'Hello <b>world</b>', score: 1.0 }],
        total: 1,
        page: 1,
        limit: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
    });
    renderPage('world');
    expect(document.querySelector('b')?.textContent).toBe('world');
  });

  it('shows no-results message when results are empty and query is set', () => {
    mockUseSearchNotes.mockReturnValue({
      data: { results: [] as unknown[], total: 0, page: 1, limit: 20 },
      isLoading: false,
      isError: false,
      error: null,
    });
    renderPage('noresults');
    expect(screen.getByText(/no notes found/i)).toBeInTheDocument();
  });

  it('input value updates as user types', async () => {
    renderPage();
    const input = screen.getByPlaceholderText(/search notes/i);
    await userEvent.type(input, 'hello');
    expect(input).toHaveValue('hello');
  });
});
