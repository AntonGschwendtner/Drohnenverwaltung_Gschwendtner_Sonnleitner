# today Specification

## Purpose
Shows on the start page what needs attention today: overdue loans, loans due today and long-running loans, with the key numbers.

## Requirements

### Requirement: Today page
The application SHALL open on a page "Today" (REQ-036). It SHALL show the number of active loans, loans due today, overdue loans and available drones, and list the overdue loans with the days overdue (most overdue first), the loans due today, the long-running loans and the reservations of today (REQ-028), each with drone and student group.

#### Scenario: Open the app
- **GIVEN** the app is running
- **WHEN** a user opens the address of the app without a page
- **THEN** the page "Today" is shown

#### Scenario: Something is due or late
- **GIVEN** "TELLO-07" is overdue for 3 days, "TELLO-08" for 1 day and "TELLO-09" is due today
- **WHEN** the page "Today" is shown
- **THEN** it counts 2 overdue loans and 1 loan due today
- **AND** it lists "TELLO-07" before "TELLO-08" under overdue and "TELLO-09" under due today

#### Scenario: Nothing is due
- **GIVEN** no active loan is overdue, due today or long-running and nothing is reserved today
- **WHEN** the page "Today" is shown
- **THEN** it says that nothing needs attention today

#### Scenario: Go to the loan
- **GIVEN** the page "Today" lists an overdue loan of "TELLO-07"
- **WHEN** the user follows it
- **THEN** the loan page opens, where the loan can be returned

#### Scenario: Reserved today
- **GIVEN** "TELLO-07" is reserved for "Group 3" today
- **WHEN** the page "Today" is shown
- **THEN** it lists "TELLO-07" for "Group 3" under reserved today

### Requirement: Page change starts at the top
Switching to another page through the navigation or a link SHALL show the new page from its top (REQ-043). Going back or forward in the browser SHALL return to the earlier scroll position.

#### Scenario: Switch page after scrolling
- **GIVEN** the drone list is scrolled down
- **WHEN** "Loans" is chosen in the navigation
- **THEN** the loan page is shown from its top

### Requirement: Tiles as a traffic light
A tile on the today page that counts more than zero SHALL be tinted in its color (REQ-045): red for overdue, orange for due today, green for available. A tile that counts zero SHALL stay calm. The tiles only show numbers and are not links.

#### Scenario: Overdue loans light up
- **GIVEN** one loan is overdue and none is due today
- **WHEN** the today page is opened
- **THEN** the tile "Overdue" is tinted red and the tile "Due today" is not

### Requirement: Success messages
After a successful action, such as creating, saving, loaning, returning, reserving, deleting, restoring, reporting or repairing, the application SHALL show a short message at the bottom right that names the affected drone or group (REQ-044). It SHALL slide in, stay about two and a half seconds and then slide out softly instead of vanishing at once; it can be closed earlier. Error messages stay on the page as before.

#### Scenario: Loan a drone
- **WHEN** "TELLO-07" is loaned to "Group 3"
- **THEN** the message "TELLO-07 is loaned to Group 3." appears and disappears by itself
