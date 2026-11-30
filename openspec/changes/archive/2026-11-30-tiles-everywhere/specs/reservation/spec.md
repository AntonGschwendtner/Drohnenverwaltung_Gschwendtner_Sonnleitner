## ADDED Requirements

### Requirement: Reservations as tiles
The reservations of today and later SHALL be shown as tiles when the view "Tiles" is chosen in the settings (REQ-057). Each tile shows the day, the mark "Today", the drone, the student group, the note that the drone is loaned right now and the cancel button. The week overview stays a grid of days.

#### Scenario: Reservation of today as a tile
- **GIVEN** the view "Tiles" is chosen in the settings
- **AND** "TELLO-07" is reserved for "Group 3" today and is loaned right now
- **WHEN** the reservation page is opened
- **THEN** the tile shows "Today", "TELLO-07", "Group 3" and "loaned right now"
- **AND** the tile offers to cancel the reservation
