# reservation Specification

## Purpose
Lets a student group reserve a drone for one day in advance, so the drone is kept for that group on that day, and lets reservations be listed and cancelled.

## Requirements

### Requirement: Create reservation
The system SHALL allow a drone to be reserved for a student group on one day (REQ-027). The day SHALL be today or later. A drone SHALL have at most one reservation per day. Drone and student group SHALL exist and SHALL NOT be in the trash; a defective drone SHALL NOT be reserved. A loaned drone MAY be reserved.

#### Scenario: Reserve a drone
- **GIVEN** today is 19.08.2026 and "TELLO-07" has no reservation on 21.08.2026
- **WHEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **THEN** the reservation is stored

#### Scenario: Day in the past
- **GIVEN** today is 19.08.2026
- **WHEN** "TELLO-07" is reserved for "Group 3" on 18.08.2026
- **THEN** the reservation is rejected

#### Scenario: Drone already reserved on that day
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** "TELLO-07" is reserved for "Group 4" on 21.08.2026
- **THEN** the reservation is rejected

#### Scenario: Same drone on another day
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** "TELLO-07" is reserved for "Group 4" on 22.08.2026
- **THEN** the reservation is stored

#### Scenario: Unknown drone or student group
- **GIVEN** the system is running
- **WHEN** a reservation is created for a drone or student group that does not exist
- **THEN** the reservation is rejected

#### Scenario: Defective drone
- **GIVEN** a defect was reported for "TELLO-07"
- **WHEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **THEN** the reservation is rejected

#### Scenario: Drone or group in the trash
- **GIVEN** "TELLO-07" or "Group 3" is in the trash
- **WHEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **THEN** the reservation is rejected

#### Scenario: Two reservations at the same time
- **GIVEN** "TELLO-07" has no reservation on 21.08.2026
- **WHEN** two reservations of "TELLO-07" for 21.08.2026 are created at the same time
- **THEN** exactly one of them is stored

### Requirement: List and cancel reservations
The system SHALL list the reservations of today and later days with drone, student group and day, the earliest day first (REQ-028). A reservation SHALL be cancellable; a cancelled reservation SHALL no longer be listed or applied. Past reservations SHALL NOT be listed.

#### Scenario: List upcoming reservations
- **GIVEN** today is 19.08.2026
- **AND** reservations exist for 18.08.2026, 21.08.2026 and 20.08.2026
- **WHEN** the reservations are listed
- **THEN** the reservations of 20.08.2026 and 21.08.2026 are shown in this order

#### Scenario: Cancel a reservation
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** the reservation is cancelled
- **THEN** it is no longer listed
- **AND** "TELLO-07" can be reserved for another group on 21.08.2026

#### Scenario: Reservation of a loaned drone
- **GIVEN** "TELLO-07" is loaned to "Group 4"
- **AND** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** the reservations are listed
- **THEN** the reservation shows that "TELLO-07" is currently loaned

### Requirement: Reservations and deleting
A drone or student group with a reservation for today or a later day SHALL NOT be moved into the trash; the reservation has to be cancelled first (REQ-027). When a drone or student group is deleted for good or by the general reset, its reservations SHALL be deleted with it.

#### Scenario: Delete a reserved drone
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** "TELLO-07" is deleted
- **THEN** the deletion is rejected with a message naming the reservation on 21.08.2026
- **AND** "TELLO-07" stays listed

#### Scenario: Delete a group with a reservation
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** "Group 3" is deleted
- **THEN** the deletion is rejected with a message naming the reservation

#### Scenario: Reservations go with the general reset
- **GIVEN** "TELLO-07" is reserved for "Group 3" on 21.08.2026
- **WHEN** the general reset deletes all drones
- **THEN** no reservation is listed

### Requirement: Week overview
The reservation page SHALL show a week from Monday to Sunday with the drones as rows (REQ-053). A reserved day shows the student group. A free day from today on, for a drone that is not defective, can be chosen and fills drone and date of the reservation form. The week can be moved forward and back; on Saturday and Sunday the overview starts with the next week.

#### Scenario: Pick a free day
- **GIVEN** today is Wednesday, 19.08.2026, and "TELLO-07" is reserved for "Group 3" on Friday
- **WHEN** the reservation page is opened
- **THEN** the overview shows "Group 3" on Friday and free days from Wednesday on
- **AND** choosing Thursday fills "TELLO-07" and 20.08.2026 into the form

### Requirement: Reservations as tiles
The reservations of today and later SHALL be shown as tiles when the view "Tiles" is chosen in the settings (REQ-057). Each tile shows the day, the mark "Today", the drone, the student group, the note that the drone is loaned right now and the cancel button. The week overview stays a grid of days.

#### Scenario: Reservation of today as a tile
- **GIVEN** the view "Tiles" is chosen in the settings
- **AND** "TELLO-07" is reserved for "Group 3" today and is loaned right now
- **WHEN** the reservation page is opened
- **THEN** the tile shows "Today", "TELLO-07", "Group 3" and "loaned right now"
- **AND** the tile offers to cancel the reservation
