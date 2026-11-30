## MODIFIED Requirements

### Requirement: Drones as tiles
The drone list SHALL show tiles instead of the list when the view "Tiles" is chosen in the settings (REQ-052, REQ-056); the page itself has no switch. The drone trash below follows the view, with name, day of deletion, number of loans, restore and delete for good on each tile. Each tile shows number, status, name, description, the student group with the days of an active loan and its due or overdue mark, a defect and the next reservation, and the actions of the list; editing switches the page to the list without changing the setting, and after the edit the page follows the setting again. Search and status filter apply to both views.

#### Scenario: Switch to tiles
- **GIVEN** "TELLO-07" is loaned to "Group 3" for 9 days and 2 days overdue
- **WHEN** the view "Tiles" is chosen in the settings and the drone page is opened
- **THEN** the tile of "TELLO-07" shows "Group 3 · 9 days" and "Overdue for 2 days"
- **AND** the page offers no switch between list and tiles

#### Scenario: Edit from a tile
- **GIVEN** the view "Tiles" is chosen in the settings
- **WHEN** the user edits "TELLO-07" from its tile
- **THEN** the page shows the list with the edit fields of "TELLO-07"
- **AND** the view in the settings stays "Tiles"
- **AND** after the edit is saved or cancelled the page shows tiles again
