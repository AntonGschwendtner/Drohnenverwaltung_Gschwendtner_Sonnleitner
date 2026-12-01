# interface Specification

## Purpose
How the application looks and feels across all pages: empty lists, loading, status lights and dangerous questions.

## Requirements

### Requirement: Empty lists with a first step
A list that has never had an entry, such as the drones, student groups, active loans, history or reservations, SHALL show a drawing of a hovering drone instead of only a sentence (REQ-047). The empty drone list and the empty student group list SHALL offer a button for the first step that moves to the name field of the form.

#### Scenario: No drones yet
- **GIVEN** no drone exists
- **WHEN** "Add the first drone" is chosen under the empty list
- **THEN** the name field of the new-drone form has the focus

### Requirement: Loading as a radar
While a list is loading, the page SHALL show a radar sweep like the one in the logo above the placeholder strips (REQ-048), and screen readers SHALL hear "Loading".

#### Scenario: A slow list
- **WHEN** the drone list is still loading
- **THEN** a turning radar beam and the word "Loading" are shown

### Requirement: Living status lights
The status lights SHALL move gently (REQ-049): Available breathes calmly, Loaned blinks like a beacon, Defective flashes like a warning light, and the overdue stamp glows slowly. With reduced motion switched on in the system, they SHALL stand still.

#### Scenario: Reduced motion
- **GIVEN** the system asks for reduced motion
- **WHEN** the drone list is shown
- **THEN** no status light moves

### Requirement: Dangerous questions in red
A question about something that cannot be undone SHALL carry red warning tape, a red heading and a red confirm button, so it cannot be mistaken for a harmless one (REQ-050). This applies to deleting for good, emptying a trash, deleting the history and the confirmation of reset and restore in the settings.

#### Scenario: Empty the trash
- **WHEN** "Empty trash" is chosen
- **THEN** the question shows red warning tape and a red confirm button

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
