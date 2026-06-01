import { describe, it, expect, beforeEach } from 'vitest';
import { useNotesFilterStore } from './notesFilterStore';

beforeEach(() => {
  useNotesFilterStore.getState().resetFilters();
});

describe('notesFilterStore', () => {
  it('initial state has default values', () => {
    const state = useNotesFilterStore.getState();
    expect(state.page).toBe(1);
    expect(state.limit).toBe(20);
    expect(state.sortBy).toBe('createdAt');
    expect(state.sortOrder).toBe('desc');
    expect(state.tags).toEqual([]);
    expect(state.includeDeleted).toBe(false);
  });

  it('setFilter updates sortBy and resets page to 1', () => {
    useNotesFilterStore.getState().setFilter({ page: 3 });
    useNotesFilterStore.getState().setFilter({ sortBy: 'title' });

    const state = useNotesFilterStore.getState();
    expect(state.sortBy).toBe('title');
    expect(state.page).toBe(1);
  });

  it('setFilter with only page update does not reset page', () => {
    useNotesFilterStore.getState().setFilter({ page: 5 });
    expect(useNotesFilterStore.getState().page).toBe(5);
  });

  it('setFilter updates tags', () => {
    useNotesFilterStore.getState().setFilter({ tags: ['tag-1', 'tag-2'] });
    expect(useNotesFilterStore.getState().tags).toEqual(['tag-1', 'tag-2']);
  });

  it('setFilter updates includeDeleted', () => {
    useNotesFilterStore.getState().setFilter({ includeDeleted: true });
    expect(useNotesFilterStore.getState().includeDeleted).toBe(true);
  });

  it('resetFilters restores all defaults', () => {
    useNotesFilterStore.getState().setFilter({ sortBy: 'title', page: 5, tags: ['t1'], includeDeleted: true });
    useNotesFilterStore.getState().resetFilters();

    const state = useNotesFilterStore.getState();
    expect(state.sortBy).toBe('createdAt');
    expect(state.page).toBe(1);
    expect(state.tags).toEqual([]);
    expect(state.includeDeleted).toBe(false);
  });
});
