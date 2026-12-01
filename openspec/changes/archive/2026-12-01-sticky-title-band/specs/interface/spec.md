## MODIFIED Requirements

### Requirement: Column titles stay visible
In the list view the column titles of a list SHALL stay visible right below the header while the list is scrolled, until the list ends (REQ-058). While the list runs under the header, the titles SHALL form one dark band with the header across the whole width, without a gap. On narrow screens, where every row is a card with its own labels, and in print this SHALL not apply.

#### Scenario: Scroll a long history
- **GIVEN** the view "List" is chosen and the history holds 100 returned loans
- **WHEN** the user scrolls down to the 50th loan
- **THEN** the column titles "Student group", "Drone", "Batteries", "Propellers", "Loan date" and "Return date" are still shown right below the header
- **AND** they sit on a dark band that joins the header without a gap

#### Scenario: Top of the list
- **GIVEN** the view "List" is chosen
- **WHEN** the history is opened and not scrolled
- **THEN** the column titles are shown above the first loan without a band
