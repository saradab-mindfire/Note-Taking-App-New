## ADDED Requirements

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
