## ADDED Requirements

### Requirement: Share modal dialog includes an accessible description
The `ShareModal` dialog SHALL include a `DialogDescription` element that describes the modal's purpose to assistive technologies. The description SHALL be rendered using a visually hidden wrapper so it does not alter the visible layout. No accessibility warnings related to missing `aria-describedby` SHALL appear in test output.

#### Scenario: DialogDescription is present in the DOM
- **WHEN** the ShareModal is rendered and open
- **THEN** the dialog SHALL contain a `DialogDescription` element in the DOM accessible to screen readers

#### Scenario: No accessibility warnings emitted during tests
- **WHEN** the ShareModal unit tests run
- **THEN** no Radix UI accessibility warnings about missing dialog descriptions SHALL appear in test output
