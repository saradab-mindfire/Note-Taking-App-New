## Requirements

### Requirement: Backend authentication flows are covered by unit tests
The test suite SHALL include unit tests for the authentication service and controllers covering registration, login, token refresh, logout, and auth middleware. Each test SHALL mock Prisma and JWT dependencies. Tests SHALL run in isolation without a live database.

#### Scenario: User registration succeeds with valid data
- **WHEN** `authService.register` is called with a unique email and valid password
- **THEN** it SHALL return a created user record with a hashed password

#### Scenario: Duplicate email rejected during registration
- **WHEN** `authService.register` is called with an email that already exists
- **THEN** it SHALL throw a conflict error

#### Scenario: Login succeeds with correct credentials
- **WHEN** `authService.login` is called with a valid email and matching password
- **THEN** it SHALL return access and refresh tokens

#### Scenario: Login fails with wrong password
- **WHEN** `authService.login` is called with a valid email but incorrect password
- **THEN** it SHALL throw an unauthorized error

#### Scenario: Refresh token generates new access token
- **WHEN** `authService.refresh` is called with a valid, non-revoked refresh token
- **THEN** it SHALL return a new access token

#### Scenario: Revoked refresh token is rejected
- **WHEN** `authService.refresh` is called with a refresh token that has been revoked
- **THEN** it SHALL throw an unauthorized error

#### Scenario: Logout revokes the refresh token
- **WHEN** `authService.logout` is called with a valid refresh token
- **THEN** it SHALL mark the token as revoked in the store

#### Scenario: Auth middleware passes valid JWT
- **WHEN** the auth middleware receives a request with a valid Bearer JWT
- **THEN** it SHALL attach the decoded user payload to `req.user` and call `next()`

#### Scenario: Auth middleware rejects missing or malformed JWT
- **WHEN** the auth middleware receives a request with no token or an invalid token
- **THEN** it SHALL respond with 401 Unauthorized

---

### Requirement: Backend password reset flows are covered by unit tests
The test suite SHALL include unit tests for OTP generation, validation, expiry, and password reset success/failure paths.

#### Scenario: OTP is generated and stored for a valid email
- **WHEN** `passwordResetService.requestReset` is called with a registered email
- **THEN** a hashed OTP SHALL be stored with an expiry timestamp

#### Scenario: Valid OTP resets the password
- **WHEN** `passwordResetService.resetPassword` is called with a correct OTP within expiry
- **THEN** the user's password SHALL be updated and the OTP record deleted

#### Scenario: Expired OTP is rejected
- **WHEN** `passwordResetService.resetPassword` is called with a valid OTP past its expiry
- **THEN** it SHALL throw a bad-request error indicating expiry

#### Scenario: Invalid OTP is rejected
- **WHEN** `passwordResetService.resetPassword` is called with an OTP that does not match
- **THEN** it SHALL throw a bad-request error

---

### Requirement: Backend notes service and controller are covered by unit tests
The test suite SHALL include unit tests for CRUD operations, soft delete, restore, and ownership validation on the notes service.

#### Scenario: Note is created and returned
- **WHEN** `notesService.create` is called with valid title, content, and userId
- **THEN** the created note record SHALL be returned

#### Scenario: Note update respects ownership
- **WHEN** `notesService.update` is called with a noteId that belongs to a different user
- **THEN** it SHALL throw a forbidden or not-found error

#### Scenario: Note soft delete sets deletedAt
- **WHEN** `notesService.delete` is called for an owned note
- **THEN** the note's `deletedAt` field SHALL be set to the current timestamp

#### Scenario: Soft-deleted note is excluded from list results
- **WHEN** `notesService.list` is called
- **THEN** notes where `deletedAt` is not null SHALL NOT appear in the result

#### Scenario: Restore clears deletedAt
- **WHEN** `notesService.restore` is called for a soft-deleted owned note
- **THEN** the note's `deletedAt` field SHALL be set to null

---

### Requirement: Backend tags service is covered by unit tests
The test suite SHALL include unit tests for tag CRUD, duplicate prevention, and note count calculation.

#### Scenario: Tag is created for the owning user
- **WHEN** `tagsService.create` is called with a unique name for a userId
- **THEN** the created tag record SHALL be returned

#### Scenario: Duplicate tag name for the same user is rejected
- **WHEN** `tagsService.create` is called with a name that already exists for the same userId
- **THEN** it SHALL throw a conflict error

#### Scenario: Tag update changes the name
- **WHEN** `tagsService.update` is called with a new name for an owned tag
- **THEN** the tag record SHALL reflect the updated name

#### Scenario: Tag delete removes the record
- **WHEN** `tagsService.delete` is called for an owned tag
- **THEN** the tag SHALL be removed from the data store

#### Scenario: Note count per tag is returned correctly
- **WHEN** `tagsService.list` is called
- **THEN** each tag SHALL include a `_count.notes` reflecting the number of associated non-deleted notes

---

### Requirement: Backend search service is covered by unit tests
The test suite SHALL include unit tests for full-text query generation, pagination, and highlight generation.

#### Scenario: Full-text search returns ranked results
- **WHEN** `searchService.search` is called with a query string
- **THEN** it SHALL issue a PostgreSQL full-text search query and return matching notes ordered by relevance

#### Scenario: Pagination limits and offsets results
- **WHEN** `searchService.search` is called with `page` and `limit` parameters
- **THEN** results SHALL be sliced to the requested page window

#### Scenario: Highlight snippets are included in results
- **WHEN** `searchService.search` returns results
- **THEN** each result SHALL include a `highlight` field with the matched excerpt

---

### Requirement: Backend sharing service is covered by unit tests
The test suite SHALL include unit tests for share token generation, revocation, expiry validation, and view count increment.

#### Scenario: Share token is generated for an owned note
- **WHEN** `sharingService.createShareLink` is called for a note the user owns
- **THEN** a unique token SHALL be stored with the note association and optional expiry

#### Scenario: Revoked share link is inaccessible
- **WHEN** `sharingService.getSharedNote` is called with a revoked token
- **THEN** it SHALL throw a not-found or forbidden error

#### Scenario: Expired share link is rejected
- **WHEN** `sharingService.getSharedNote` is called with a token past its `expiresAt`
- **THEN** it SHALL throw a gone or forbidden error

#### Scenario: View count increments on valid access
- **WHEN** `sharingService.getSharedNote` is called with a valid, non-expired token
- **THEN** the share link's `viewCount` SHALL be incremented by 1

---

### Requirement: Backend version history service is covered by unit tests
The test suite SHALL include unit tests for snapshot creation, retrieval, restore, and retention cleanup.

#### Scenario: Snapshot is created on note save
- **WHEN** `versionsService.createSnapshot` is called with a noteId and content
- **THEN** a new version record SHALL be persisted with the provided content and a timestamp

#### Scenario: Version list is returned newest-first
- **WHEN** `versionsService.listVersions` is called for a noteId
- **THEN** versions SHALL be returned ordered by `createdAt` descending

#### Scenario: Restore version updates the note content
- **WHEN** `versionsService.restoreVersion` is called with a noteId and versionId
- **THEN** the note's title and content SHALL be updated to match the version snapshot

#### Scenario: Retention cleanup removes oldest versions beyond the limit
- **WHEN** `versionsService.pruneVersions` is called for a note with more versions than the retention limit
- **THEN** the oldest versions beyond the limit SHALL be deleted

---

### Requirement: Frontend authentication components are covered by unit tests
The test suite SHALL include unit tests for login, register, forgot password, and reset password form components, plus route protection components.

#### Scenario: Login form shows validation error for empty submission
- **WHEN** the user submits the LoginPage form without entering credentials
- **THEN** validation error messages SHALL be displayed for email and password fields

#### Scenario: Register form shows validation error for mismatched passwords
- **WHEN** the RegisterPage form is submitted with non-matching password and confirm-password fields
- **THEN** a validation error SHALL be displayed on the confirm-password field

#### Scenario: Forgot password form accepts a valid email
- **WHEN** ForgotPasswordPage form is submitted with a valid email
- **THEN** the `useForgotPassword` mutation SHALL be called with that email

#### Scenario: Reset password form validates new password strength
- **WHEN** ResetPasswordPage form is submitted with a password below minimum strength
- **THEN** a validation error SHALL be displayed

#### Scenario: AuthRoute redirects unauthenticated users
- **WHEN** AuthRoute renders and the auth store has no authenticated user
- **THEN** the component SHALL redirect to the login page

#### Scenario: ProtectedRoute renders children for authenticated users
- **WHEN** ProtectedRoute renders with a valid authenticated user in the auth store
- **THEN** the child components SHALL be rendered

---

### Requirement: Frontend notes components are covered by unit tests
The test suite SHALL include unit tests for the notes list, note card, pagination, filter bar, and new note navigation.

#### Scenario: NotesList renders a note card for each note
- **WHEN** NotesList receives a list of notes
- **THEN** a NoteCard SHALL be rendered for each note in the list

#### Scenario: NotesPagination emits page change on button click
- **WHEN** the user clicks the next-page button in NotesPagination
- **THEN** the `onPageChange` callback SHALL be called with the incremented page number

#### Scenario: NotesFilterBar emits sort change on selection
- **WHEN** the user changes the sort option in NotesFilterBar
- **THEN** the sort state SHALL be updated in the notes filter store

#### Scenario: NotesList shows empty state when no notes exist
- **WHEN** NotesList receives an empty array
- **THEN** an empty-state message SHALL be rendered

---

### Requirement: Frontend editor component is covered by unit tests
The test suite SHALL include unit tests for the RichTextEditor and NoteEditorPage covering autosave, save status display, and error handling.

#### Scenario: RichTextEditor renders without crashing with TipTap mocked
- **WHEN** RichTextEditor is rendered with TipTap mocked
- **THEN** the component SHALL mount without throwing

#### Scenario: Autosave triggers after debounce interval
- **WHEN** the editor content changes and the debounce interval elapses (via fake timers)
- **THEN** the `useUpdateNote` mutation SHALL be called with the updated content

#### Scenario: Save status displays saving indicator while mutation is pending
- **WHEN** the update mutation is in-flight (`isPending: true`)
- **THEN** a saving status indicator SHALL be visible in the editor toolbar

#### Scenario: Save status displays error when mutation fails
- **WHEN** the update mutation returns an error
- **THEN** an error indicator SHALL be visible and the autosave SHALL not be retried automatically

---

### Requirement: Frontend search components are covered by unit tests
The test suite SHALL include unit tests for search input debounce, results rendering, highlight display, and pagination.

#### Scenario: Search input debounces the query call
- **WHEN** the user types in the search input rapidly
- **THEN** `useSearchNotes` SHALL only be called after the debounce period elapses

#### Scenario: Search results list renders one item per result
- **WHEN** `useSearchNotes` returns a list of results
- **THEN** a result item SHALL be rendered for each entry

#### Scenario: Highlight text is rendered for each result
- **WHEN** a search result includes a `highlight` field
- **THEN** the matched excerpt SHALL be displayed in the result item

---

### Requirement: Frontend sharing components are covered by unit tests
The test suite SHALL include unit tests for the ShareModal covering link generation, copy, revoke, and expiry display.

#### Scenario: ShareModal renders generate button when no link exists
- **WHEN** ShareModal renders with no existing share link
- **THEN** a generate-link button SHALL be visible

#### Scenario: Generate link calls createShareLink mutation
- **WHEN** the user clicks the generate-link button
- **THEN** `useCreateShareLink` mutation SHALL be called with the note id

#### Scenario: Copy link copies to clipboard
- **WHEN** the user clicks the copy button next to an existing share link
- **THEN** `navigator.clipboard.writeText` SHALL be called with the share URL

#### Scenario: Revoke link calls revokeShareLink mutation
- **WHEN** the user clicks the revoke button
- **THEN** `useRevokeShareLink` mutation SHALL be called with the share link id

#### Scenario: Expiry date is displayed when set
- **WHEN** a share link has an `expiresAt` value
- **THEN** the formatted expiry date SHALL be visible in the modal

---

### Requirement: Frontend version history components are covered by unit tests
The test suite SHALL include unit tests for the VersionHistoryDrawer covering list rendering, restore dialog, and restore execution.

#### Scenario: VersionHistoryDrawer renders version list
- **WHEN** VersionHistoryDrawer opens with versions returned by `useVersionList`
- **THEN** one list item SHALL be rendered per version

#### Scenario: Selecting a version shows restore button
- **WHEN** the user clicks a version item
- **THEN** a Restore button SHALL become visible in the preview panel

#### Scenario: Clicking Restore opens confirmation dialog
- **WHEN** the user clicks the Restore button
- **THEN** a confirmation dialog SHALL appear

#### Scenario: Confirming restore calls the mutation and closes dialog
- **WHEN** the user confirms in the restore dialog
- **THEN** `useRestoreVersion` mutation SHALL be called and the dialog SHALL close immediately

#### Scenario: Dialog does not reappear after confirmation
- **WHEN** the user confirms the restore dialog
- **THEN** the dialog SHALL NOT reopen unless the user clicks Restore again

---

### Requirement: Frontend stores and hooks are covered by unit tests
The test suite SHALL include unit tests for `authStore`, `notesFilterStore`, and critical custom hooks.

#### Scenario: authStore sets and clears authenticated user
- **WHEN** `authStore.setUser` is called with a user object
- **THEN** `authStore.user` SHALL reflect the set value
- **WHEN** `authStore.clearUser` is called
- **THEN** `authStore.user` SHALL be null

#### Scenario: notesFilterStore updates sort and filter state
- **WHEN** `notesFilterStore.setSort` is called with a sort value
- **THEN** `notesFilterStore.sort` SHALL reflect the new value

#### Scenario: useNotesList returns paginated notes
- **WHEN** `useNotesList` is called and the API resolves successfully
- **THEN** it SHALL return the notes array and total count

#### Scenario: useUpdateNote calls the notes API and invalidates query cache
- **WHEN** `useUpdateNote` mutation is executed successfully
- **THEN** it SHALL call `PATCH /notes/:id` and invalidate the notes query cache

---

### Requirement: Frontend API service modules are covered by unit tests
The test suite SHALL include unit tests for `notes.service`, `sharing.service`, `tags.service`, and `versions.service` frontend modules, mocking `fetch`.

#### Scenario: notes.service.fetchNotes calls correct endpoint
- **WHEN** `notesService.fetchNotes` is called
- **THEN** it SHALL issue a `GET /notes` request with authorization header

#### Scenario: sharing.service.createShareLink calls correct endpoint
- **WHEN** `sharingService.createShareLink` is called with a noteId
- **THEN** it SHALL issue a `POST /notes/:id/share` request

#### Scenario: API service propagates non-2xx responses as errors
- **WHEN** an API service method receives a non-2xx HTTP response
- **THEN** it SHALL throw an error with the response status

---

### Requirement: Coverage thresholds are enforced in CI
The test suite SHALL enforce a minimum 80% coverage threshold for lines, functions, branches, and statements on both backend and frontend. Coverage reports SHALL be generated in lcov and text formats.

#### Scenario: Backend coverage meets threshold
- **WHEN** `pnpm test --coverage` is run in `apps/backend`
- **THEN** the coverage report SHALL show ≥80% for lines, functions, branches, and statements

#### Scenario: Frontend coverage meets threshold
- **WHEN** `pnpm test --coverage` is run in `apps/frontend`
- **THEN** the coverage report SHALL show ≥80% for lines, functions, branches, and statements

#### Scenario: Coverage below threshold fails the pipeline
- **WHEN** any coverage metric falls below 80%
- **THEN** the `pnpm test` command SHALL exit with a non-zero code

---

### Requirement: Backend API services handle network and unexpected errors
The test suite SHALL include unit tests verifying that backend service functions propagate or transform unexpected errors (non-Prisma, non-HTTP) correctly and do not swallow exceptions silently.

#### Scenario: Unhandled Prisma error propagates from notes service
- **WHEN** the Prisma mock throws an unexpected database error in `notesService`
- **THEN** the service function SHALL propagate the error without swallowing it

#### Scenario: Invalid userId type rejected at service boundary
- **WHEN** a notes service method is called with a malformed or empty userId
- **THEN** it SHALL throw an appropriate validation or bad-request error

---

### Requirement: Backend auth service covers token edge cases
The test suite SHALL include unit tests for edge cases in token refresh and logout flows.

#### Scenario: Refresh with already-used token is rejected
- **WHEN** `authService.refresh` is called with a token that was previously used for rotation
- **THEN** it SHALL throw an unauthorized error

#### Scenario: Logout with unknown token does not throw
- **WHEN** `authService.logout` is called with a token not found in the store
- **THEN** it SHALL complete without error (idempotent)

---

### Requirement: Frontend API service modules handle non-2xx responses for all methods
The test suite SHALL include unit tests verifying that every API service method (create, update, delete, and fetch variants) throws an error when the server responds with a non-2xx status.

#### Scenario: notesService.createNote rejects on 400 response
- **WHEN** `notesService.createNote` receives a 400 response
- **THEN** it SHALL throw an error containing the response status

#### Scenario: notesService.deleteNote rejects on 404 response
- **WHEN** `notesService.deleteNote` receives a 404 response
- **THEN** it SHALL throw an error containing the response status

#### Scenario: sharingService.revokeShareLink rejects on 403 response
- **WHEN** `sharingService.revokeShareLink` receives a 403 response
- **THEN** it SHALL throw an error containing the response status

---

### Requirement: Frontend mutation error states are covered by unit tests
The test suite SHALL include unit tests verifying that UI components display error feedback when mutations fail.

#### Scenario: NoteEditorPage shows error toast when save mutation fails
- **WHEN** the `useUpdateNote` mutation returns an error
- **THEN** an error notification SHALL be visible in the editor

#### Scenario: ShareModal shows inline error when generate mutation fails
- **WHEN** the `useCreateShareLink` mutation returns an error
- **THEN** an inline error message SHALL be rendered inside the modal

#### Scenario: ShareModal shows inline error when revoke mutation fails
- **WHEN** the `useRevokeShareLink` mutation returns an error
- **THEN** an inline error message SHALL be rendered inside the modal and the link SHALL be restored to the list

---

### Requirement: Frontend form components reject boundary-invalid inputs
The test suite SHALL include unit tests for form components verifying behavior at input boundaries (empty strings, very long values, special characters).

#### Scenario: Login form rejects whitespace-only email
- **WHEN** the LoginPage form is submitted with an email field containing only whitespace
- **THEN** a validation error SHALL be displayed for the email field

#### Scenario: Register form rejects password below minimum length
- **WHEN** the RegisterPage form is submitted with a password shorter than the minimum required length
- **THEN** a validation error SHALL be displayed for the password field
