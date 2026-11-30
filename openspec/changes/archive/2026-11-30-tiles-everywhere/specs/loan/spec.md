## ADDED Requirements

### Requirement: Active loans as tiles
The active loans SHALL be shown as tiles when the view "Tiles" is chosen in the settings (REQ-057). Each tile shows the drone, the student group, the days, the accessories, the loan date, the planned return date, the marks overdue, due today and long loan, the note and the return button.

#### Scenario: Overdue loan as a tile
- **GIVEN** the view "Tiles" is chosen in the settings
- **AND** "TELLO-07" is loaned to "Group 3" for 9 days and 2 days overdue
- **WHEN** the loan page is opened
- **THEN** the tile of "TELLO-07" shows "Group 3", "9 days" and "Overdue for 2 days"
- **AND** the tile offers to return "TELLO-07"

### Requirement: Loan history as tiles
The loan history SHALL show one tile per returned loan when the view "Tiles" is chosen in the settings (REQ-057), with drone, student group, loan and return date, the accessories with what is missing, the planned return date and the note. The search SHALL apply to the tiles. Printing SHALL still print the table.

#### Scenario: Returned loan as a tile
- **GIVEN** the view "Tiles" is chosen in the settings
- **AND** "TELLO-07" came back from "Group 3" with 1 of 4 batteries missing
- **WHEN** the loan history is opened
- **THEN** the tile of the loan shows "TELLO-07", "Group 3" and "1 missing"

#### Scenario: Search the tiles
- **GIVEN** the view "Tiles" is chosen and the history holds loans of "TELLO-07" and "TELLO-08"
- **WHEN** the user searches for "08"
- **THEN** only the tile of "TELLO-08" is shown
