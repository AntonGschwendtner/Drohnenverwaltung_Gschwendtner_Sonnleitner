## MODIFIED Requirements

### Requirement: Student groups as tiles
The student group list SHALL show tiles instead of the list when the view "Tiles" is chosen in the settings, like the drone list (REQ-054, REQ-056); the page itself has no switch. Each tile shows the name, the group leader, the first members with the leader first, every drone the group has right now with its days and due or overdue mark, and the actions of the list; editing switches the page to the list without changing the setting, and after the edit the page follows the setting again. A group with drones out is marked in the loaned colour, one with an overdue drone in the alarm colour. The trash below follows the view.

#### Scenario: A group with a drone due today
- **GIVEN** the view "Tiles" is chosen in the settings
- **AND** "Group 3" with the leader "Ben Wagner" has "TELLO-07" for 9 days, due today
- **WHEN** the student group page is opened
- **THEN** the tile of "Group 3" shows "Ben Wagner" and "TELLO-07 · 9 days" with "Due today"
- **AND** the page offers no switch between list and tiles
