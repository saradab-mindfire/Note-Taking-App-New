import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './authStore';

beforeEach(() => {
  useAuthStore.setState({
    accessToken: null,
    user: null,
    isAuthLoading: true,
  });
  localStorage.clear();
});

describe('authStore', () => {
  it('initial state has null accessToken and user', () => {
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
  });

  it('setAuth stores accessToken, user, and refreshToken in localStorage', () => {
    const user = { id: 'u-1', email: 'alice@example.com' };
    useAuthStore.getState().setAuth('access-token', user, 'refresh-token');

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe('access-token');
    expect(state.user).toEqual(user);
    expect(localStorage.getItem('refresh_token')).toBe('refresh-token');
  });

  it('clearAuth sets accessToken and user to null', () => {
    useAuthStore.getState().setAuth('token', { id: 'u-1', email: 'alice@example.com' }, 'refresh');
    useAuthStore.getState().clearAuth();

    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isAuthLoading).toBe(false);
  });

  it('logout removes refresh_token from localStorage and clears auth', () => {
    localStorage.setItem('refresh_token', 'old-token');
    useAuthStore.getState().setAuth('token', { id: 'u-1', email: 'alice@example.com' }, 'old-token');
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
  });

  it('setAccessToken updates only the access token', () => {
    useAuthStore.getState().setAuth('old-token', { id: 'u-1', email: 'alice@example.com' }, 'refresh');
    useAuthStore.getState().setAccessToken('new-token');

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe('new-token');
    expect(state.user?.email).toBe('alice@example.com');
  });
});
