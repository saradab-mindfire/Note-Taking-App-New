## ADDED Requirements

### Requirement: Version history drawer dialog includes an accessible description
The `VersionHistoryDrawer` dialog SHALL include a `DialogDescription` element that describes the drawer's purpose to assistive technologies. The description SHALL be rendered using a visually hidden wrapper so it does not alter the visible layout. No accessibility warnings related to missing `aria-describedby` SHALL appear in test output.

#### Scenario: DialogDescription is present in the DOM
- **WHEN** the VersionHistoryDrawer is rendered and open
- **THEN** the dialog SHALL contain a `DialogDescription` element in the DOM accessible to screen readers

#### Scenario: No accessibility warnings emitted during tests
- **WHEN** the VersionHistoryDrawer unit tests run
- **THEN** no Radix UI accessibility warnings about missing dialog descriptions SHALL appear in test output
