## ADDED Requirements

### Requirement: Column titles stay visible
In the list view the column titles of a list SHALL stay visible right below the header while the list is scrolled, until the list ends (REQ-058). On narrow screens, where every row is a card with its own labels, and in print this SHALL not apply.

#### Scenario: Scroll a long history
- **GIVEN** the view "List" is chosen and the history holds 100 returned loans
- **WHEN** the user scrolls down to the 50th loan
- **THEN** the column titles "Student group", "Drone", "Batteries", "Propellers", "Loan date" and "Return date" are still shown right below the header
