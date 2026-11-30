## ADDED Requirements

### Requirement: Demo data
The application SHALL fill an empty database with demo data and end when it is started with the option `--demo-data` (REQ-055). The demo data SHALL show every state the pages can show, and its dates SHALL follow the day of the start.

#### Scenario: Fill an empty database
- **GIVEN** the database is empty
- **WHEN** the application is started with the option `--demo-data`
- **THEN** the drone list shows available, loaned and defective drones
- **AND** the today page shows overdue loans, loans due today, long-running loans and reservations of today
- **AND** the history shows returned loans with missing accessories
- **AND** the trash of drones and of student groups each holds one entry
- **AND** the application ends without serving requests

#### Scenario: Dates follow the day of the start
- **GIVEN** the database is empty and today is 30.11.2026
- **WHEN** the application is started with the option `--demo-data`
- **THEN** the overdue loans have a planned return date before 30.11.2026
- **AND** every reservation is for 30.11.2026 or a later day

### Requirement: Demo data only for an empty database
The option `--demo-data` SHALL leave a database unchanged that already contains drones, student groups, loans, reservations or defects (REQ-055).

#### Scenario: Database already has data
- **GIVEN** the drone "TELLO-07" exists
- **WHEN** the application is started with the option `--demo-data`
- **THEN** no demo data is added
- **AND** "TELLO-07" is the only drone
- **AND** the application ends with an error code
