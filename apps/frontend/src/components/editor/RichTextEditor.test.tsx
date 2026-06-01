import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@tiptap/react', () => ({
  EditorContent: ({ editor }: { editor: unknown }) => (
    <div data-testid="editor-content">{editor ? 'editor-mounted' : 'no-editor'}</div>
  ),
}));

import { RichTextEditor } from './RichTextEditor';

describe('RichTextEditor', () => {
  it('renders without crashing when editor is null', () => {
    render(<RichTextEditor editor={null} />);
    expect(screen.getByTestId('editor-content')).toBeInTheDocument();
  });

  it('renders editor content area with an editor instance', () => {
    const fakeEditor = {} as Parameters<typeof RichTextEditor>[0]['editor'];
    render(<RichTextEditor editor={fakeEditor} />);
    expect(screen.getByText('editor-mounted')).toBeInTheDocument();
  });
});
