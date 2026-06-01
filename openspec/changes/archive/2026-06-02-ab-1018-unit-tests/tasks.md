## 1. Frontend Test Infrastructure

- [x] 1.1 Install `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` as dev dependencies in `apps/frontend`
- [x] 1.2 Create `apps/frontend/src/test/setup.ts` with `@testing-library/jest-dom` import, `ResizeObserver` stub, and `window.matchMedia` stub
- [x] 1.3 Add `setupFiles: ['src/test/setup.ts']` and coverage config (v8, 80% thresholds, lcov+text reporters) to `apps/frontend/vitest.config.ts`

## 2. Backend — Tags Service Tests

- [x] 2.1 Create `apps/backend/src/features/tags/tags.service.test.ts` covering: create tag, duplicate name conflict, update tag, delete tag, list tags with note count

## 3. Backend — Search Service Tests

- [x] 3.1 Create `apps/backend/src/features/search/search.service.test.ts` covering: full-text query generation, pagination (page/limit), highlight field included in results, relevance ordering

## 4. Backend — Sharing Service Tests

- [x] 4.1 Extend or replace `apps/backend/src/features/sharing/sharing.test.ts` to cover: generate share token, revoke token, expired token rejection, view count increment

## 5. Backend — Password Reset Controller Tests

- [x] 5.1 Create `apps/backend/src/features/auth/password-reset.controller.test.ts` covering: OTP generation and storage, valid OTP resets password, expired OTP rejection, invalid OTP rejection

## 6. Frontend — Auth Components Tests

- [x] 6.1 Create `apps/frontend/src/pages/LoginPage.test.tsx` covering: renders form, empty submission shows validation errors, valid submission calls `useLogin`
- [x] 6.2 Create `apps/frontend/src/pages/RegisterPage.test.tsx` covering: renders form, mismatched passwords show error, valid submission calls `useRegister`
- [x] 6.3 Create `apps/frontend/src/pages/ForgotPasswordPage.test.tsx` covering: renders form, valid email calls `useForgotPassword`
- [x] 6.4 Create `apps/frontend/src/pages/ResetPasswordPage.test.tsx` covering: renders form, weak password shows error, valid submission calls `useResetPassword`
- [x] 6.5 Create `apps/frontend/src/components/AuthRoute.test.tsx` covering: unauthenticated user redirected to login, authenticated user renders outlet
- [x] 6.6 Create `apps/frontend/src/components/ProtectedRoute.test.tsx` covering: authenticated user renders children, unauthenticated user redirected

## 7. Frontend — Notes Components Tests

- [x] 7.1 Create `apps/frontend/src/components/notes/NoteCard.test.tsx` covering: renders title, renders timestamp, click navigates to note
- [x] 7.2 Create `apps/frontend/src/components/notes/NotesList.test.tsx` covering: renders one NoteCard per note, renders empty state when list is empty
- [x] 7.3 Create `apps/frontend/src/components/notes/NotesPagination.test.tsx` covering: renders page info, next-page button calls `onPageChange`, previous-page disabled on first page
- [x] 7.4 Create `apps/frontend/src/components/notes/NotesFilterBar.test.tsx` covering: renders sort control, sort change updates notesFilterStore, tag filter updates store
- [x] 7.5 Create `apps/frontend/src/pages/NotesListPage.test.tsx` covering: renders NotesList, new-note button navigates to `/notes/new`

## 8. Frontend — Editor Component Tests

- [x] 8.1 Create `apps/frontend/src/components/editor/RichTextEditor.test.tsx` covering: mounts without crashing with TipTap mocked, calls `onChange` when content changes
- [x] 8.2 Create `apps/frontend/src/pages/NoteEditorPage.test.tsx` covering: autosave triggers after debounce (fake timers), saving indicator shown while `isPending`, error indicator shown on mutation failure

## 9. Frontend — Search Component Tests

- [x] 9.1 Create `apps/frontend/src/pages/SearchPage.test.tsx` covering: search input debounces query (fake timers), results list renders one item per result, highlight text rendered, pagination controls shown

## 10. Frontend — Sharing Component Tests

- [x] 10.1 Create `apps/frontend/src/components/notes/ShareModal.test.tsx` covering: generate button shown when no link, generate button calls `useCreateShareLink`, copy button calls `navigator.clipboard.writeText`, revoke button calls `useRevokeShareLink`, expiry date displayed when set

## 11. Frontend — Version History Component Tests

- [x] 11.1 Create `apps/frontend/src/components/notes/VersionHistoryDrawer.test.tsx` covering: renders version list items, selecting version shows restore button, restore button opens confirmation dialog, confirming calls `useRestoreVersion` and closes dialog, dialog does not reappear after confirmation

## 12. Frontend — Stores Tests

- [x] 12.1 Create `apps/frontend/src/store/authStore.test.ts` covering: `setUser` sets user, `clearUser` sets user to null, initial state is unauthenticated
- [x] 12.2 Create `apps/frontend/src/store/notesFilterStore.test.ts` covering: `setSort` updates sort, `setTagFilter` updates tag filter, `reset` restores defaults

## 13. Frontend — Hooks Tests

- [x] 13.1 Create `apps/frontend/src/hooks/useNotesList.test.ts` covering: returns notes and total on success, returns error state on failure
- [x] 13.2 Create `apps/frontend/src/hooks/useUpdateNote.test.ts` covering: calls PATCH endpoint on execute, invalidates notes query cache on success
- [x] 13.3 Create `apps/frontend/src/hooks/useRestoreVersion.test.ts` covering: calls restore endpoint on execute, invalidates note query on success, surfaces error on failure
- [x] 13.4 Create `apps/frontend/src/hooks/useSearchNotes.test.ts` covering: returns results on success, does not fire when query is empty

## 14. Frontend — API Service Tests

- [x] 14.1 Create `apps/frontend/src/services/notes.service.test.ts` covering: `fetchNotes` calls `GET /notes` with auth header, `createNote` calls `POST /notes`, non-2xx response throws error
- [x] 14.2 Create `apps/frontend/src/services/sharing.service.test.ts` covering: `createShareLink` calls `POST /notes/:id/share`, `revokeShareLink` calls `DELETE`, non-2xx throws error
- [x] 14.3 Create `apps/frontend/src/services/tags.service.test.ts` covering: `fetchTags` calls `GET /tags`, `createTag` calls `POST /tags`
- [x] 14.4 Create `apps/frontend/src/services/versions.service.test.ts` covering: `fetchVersions` calls `GET /notes/:id/versions`, `restoreVersion` calls `POST /notes/:id/versions/:versionId/restore`

## 15. Verification

- [x] 15.1 Run `pnpm test` from repo root and confirm all new tests pass with no failures
- [x] 15.2 Run `pnpm test --coverage` in `apps/backend` and confirm ≥80% lines, functions, branches, statements
- [x] 15.3 Run `pnpm test --coverage` in `apps/frontend` and confirm ≥80% lines, functions, branches, statements
- [x] 15.4 Run `pnpm lint --max-warnings 0` from repo root and confirm no lint errors
- [x] 15.5 Run `pnpm build` from repo root and confirm no build errors
