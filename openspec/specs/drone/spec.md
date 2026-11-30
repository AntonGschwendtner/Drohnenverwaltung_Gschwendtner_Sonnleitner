# drone Specification

## Purpose

Manages the drones that can be loaned and shows at any time whether each drone is available or loaned.

## Requirements

### Requirement: Create drone
The system SHALL allow a drone to be created with a unique name and a free-text description (REQ-001). The name of a drone in the trash stays taken (REQ-034).

#### Scenario: Create a drone
- **GIVEN** no drone named "TELLO-07" exists
- **WHEN** a drone is created with the name "TELLO-07" and the description "SSID: TELLO-9FA21B, rechter Propellerschutz beschädigt"
- **THEN** the drone is stored
- **AND** the drone is available

#### Scenario: Name is missing
- **GIVEN** the system is running
- **WHEN** a drone is created without a name
- **THEN** the creation is rejected

#### Scenario: Name already exists
- **GIVEN** a drone named "TELLO-07" exists
- **WHEN** another drone is created with the name "TELLO-07"
- **THEN** the creation is rejected

#### Scenario: Name of a drone in the trash
- **GIVEN** "TELLO-07" is in the trash
- **WHEN** a drone is created with the name "TELLO-07"
- **THEN** the creation is rejected with a message that "TELLO-07" is in the trash

### Requirement: List drones
The system SHALL list all drones that are not in the trash with name, status and description (REQ-034). The status SHALL be Available, Loaned or Defective (REQ-002, REQ-024). A drone with a reported defect SHALL be Defective. Otherwise the status SHALL follow from the active loan.

#### Scenario: Drone without an active loan
- **GIVEN** the drone "TELLO-07" has no active loan
- **WHEN** the drones are listed
- **THEN** "TELLO-07" is shown as Available

#### Scenario: Drone with an active loan
- **GIVEN** the drone "TELLO-07" has an active loan
- **WHEN** the drones are listed
- **THEN** "TELLO-07" is shown as Loaned

#### Scenario: Drone with a reported defect
- **GIVEN** a defect was reported for "TELLO-07"
- **WHEN** the drones are listed
- **THEN** "TELLO-07" is shown as Defective with the defect description

#### Scenario: Drone in the trash is not listed
- **GIVEN** "TELLO-07" is in the trash and "TELLO-08" is not
- **WHEN** the drones are listed
- **THEN** the list contains "TELLO-08" and not "TELLO-07"

### Requirement: Search and filter drones
The drone list SHALL be narrowed by a name search and by a status filter (REQ-011). The name search SHALL ignore upper and lower case and match parts of the name. Both conditions SHALL apply together. When no drone matches, the list SHALL say so.

#### Scenario: Search by part of the name
- **GIVEN** the drones "TELLO-07" and "MAVIC-02" exist
- **WHEN** the user searches for "tello"
- **THEN** only "TELLO-07" is shown

#### Scenario: Filter by status
- **GIVEN** "TELLO-07" is Loaned and "MAVIC-02" is Available
- **WHEN** the user filters by Available
- **THEN** only "MAVIC-02" is shown

#### Scenario: No drone matches
- **GIVEN** the drone "TELLO-07" exists
- **WHEN** the user searches for "xyz"
- **THEN** the list shows that no drone matches the search

### Requirement: Drone status overview
The drone page SHALL show the number of all drones, of available drones, of loaned drones and of defective drones (REQ-014, REQ-024). The numbers SHALL count all drones, independent of the search and the filter.

#### Scenario: Overview after a loan
- **GIVEN** three drones exist and one of them is loaned
- **WHEN** the drone page is shown
- **THEN** the overview shows 3 drones, 2 available and 1 loaned

#### Scenario: Overview ignores the search
- **GIVEN** three drones exist
- **WHEN** the user searches for a name that matches one drone
- **THEN** the overview still shows 3 drones

#### Scenario: Overview counts defective drones
- **GIVEN** three drones exist, one is loaned and one is Defective
- **WHEN** the drone page is shown
- **THEN** the overview shows 3 drones, 1 available, 1 loaned and 1 defective

### Requirement: Edit drone
The system SHALL allow the name and the description of an existing drone to be changed (REQ-015). The same rules as for creating a drone SHALL apply: the name is required and unique, and the name of a drone in the trash stays taken (REQ-034). Editing SHALL NOT change the status of the drone or its loans.

#### Scenario: Correct a name
- **GIVEN** the drone "TELO-07" exists
- **WHEN** its name is changed to "TELLO-07"
- **THEN** the drone is listed as "TELLO-07"

#### Scenario: Edit a loaned drone
- **GIVEN** "TELLO-07" is loaned to "Group 3"
- **WHEN** its description is changed
- **THEN** the description is stored
- **AND** "TELLO-07" stays Loaned

#### Scenario: Name already used
- **GIVEN** the drones "TELLO-07" and "TELLO-08" exist
- **WHEN** the name of "TELLO-08" is changed to "TELLO-07"
- **THEN** the change is rejected

#### Scenario: Unknown drone
- **GIVEN** no drone with the given identity exists
- **WHEN** the drone is edited
- **THEN** the change is rejected as not found

### Requirement: Delete drone
The system SHALL move a deleted drone into the trash with its loans (REQ-016, REQ-034). A loaned drone SHALL NOT be deleted.

#### Scenario: Delete a drone without loans
- **GIVEN** the drone "TELLO-09" has never been loaned
- **WHEN** "TELLO-09" is deleted
- **THEN** "TELLO-09" is no longer listed
- **AND** "TELLO-09" is in the trash

#### Scenario: Drone has a returned loan
- **GIVEN** "TELLO-07" was loaned to "Group 3" and returned
- **WHEN** "TELLO-07" is deleted
- **THEN** "TELLO-07" is no longer listed and is in the trash
- **AND** the returned loan stays in the history

#### Scenario: Drone is loaned
- **GIVEN** "TELLO-07" is loaned to "Group 3"
- **WHEN** "TELLO-07" is deleted
- **THEN** the deletion is rejected with a message that "TELLO-07" has to be returned first

#### Scenario: Drone is already in the trash
- **GIVEN** "TELLO-07" is in the trash
- **WHEN** "TELLO-07" is deleted again
- **THEN** the request is answered as not found

### Requirement: Drone details
The system SHALL show a single drone with name, description and status, its active loan if there is one, and all its returned loans with student group, accessories, loan date and return date, the newest return first (REQ-018).

#### Scenario: Drone with an active and a returned loan
- **GIVEN** "TELLO-07" was loaned to "Group 4" and returned
- **AND** "TELLO-07" is now loaned to "Group 3"
- **WHEN** the details of "TELLO-07" are shown
- **THEN** the active loan of "Group 3" is shown
- **AND** the returned loan of "Group 4" is listed below it

#### Scenario: Drone that was never loaned
- **GIVEN** "TELLO-09" has never been loaned
- **WHEN** the details of "TELLO-09" are shown
- **THEN** "TELLO-09" is shown as Available without loans

#### Scenario: Unknown drone
- **GIVEN** no drone with the given identity exists
- **WHEN** its details are requested
- **THEN** the request is answered as not found

### Requirement: Report and repair a defect
The system SHALL allow a defect with a required description of at most 500 characters and a required reporting student group to be reported for a drone that is not loaned (REQ-024). Reporting and repairing SHALL be possible in the drone list and on the detail page of the drone. A defect reported with a return SHALL be reported by the group of the loan. The drone SHALL show the name of the reporting group with the defect. A defective drone SHALL be marked as repaired, which removes the defect and its group and makes it available again.

#### Scenario: Report a defect
- **GIVEN** "TELLO-07" is available
- **WHEN** "Group 3" reports a defect "Motor 3 dreht nicht" for "TELLO-07"
- **THEN** "TELLO-07" is Defective
- **AND** the defect shows "Group 3" as the reporting group

#### Scenario: Student group is missing
- **GIVEN** "TELLO-07" is available
- **WHEN** a defect is reported without a student group or with an unknown one
- **THEN** the report is rejected

#### Scenario: Defect reported with a return
- **GIVEN** "TELLO-07" is loaned to "Group 3"
- **WHEN** the loan is returned with the defect "Propeller gebrochen"
- **THEN** "TELLO-07" is Defective
- **AND** the defect shows "Group 3" as the reporting group

#### Scenario: Description is missing
- **GIVEN** "TELLO-07" is available
- **WHEN** a defect without description is reported
- **THEN** the report is rejected

#### Scenario: Drone is loaned
- **GIVEN** "TELLO-07" is loaned to "Group 3"
- **WHEN** a defect is reported for "TELLO-07" without returning it
- **THEN** the report is rejected

#### Scenario: Repair a drone
- **GIVEN** "TELLO-07" is Defective
- **WHEN** "TELLO-07" is marked as repaired
- **THEN** "TELLO-07" is Available

### Requirement: Defective drone cannot be loaned
A defective drone SHALL NOT be loaned (REQ-024).

#### Scenario: Loan a defective drone
- **GIVEN** "TELLO-07" is Defective
- **WHEN** "TELLO-07" is loaned to "Group 3"
- **THEN** the loan is rejected

### Requirement: Drone trash
The system SHALL show the drones in the trash with their name, the date they were deleted and how many loans they have, the most recently deleted first (REQ-034). The details of a drone in the trash SHALL say that it is in the trash.

#### Scenario: Show the drone trash
- **GIVEN** "TELLO-07" with 2 returned loans was deleted on 20.08.2026
- **WHEN** the drone trash is shown
- **THEN** it lists "TELLO-07" with the date 20.08.2026 and 2 loans

#### Scenario: Empty drone trash
- **GIVEN** no drone is in the trash
- **WHEN** the drone trash is shown
- **THEN** the trash says that it is empty

#### Scenario: Open a drone in the trash
- **GIVEN** "TELLO-07" is in the trash
- **WHEN** the details of "TELLO-07" are opened
- **THEN** the details say that "TELLO-07" is in the trash
- **AND** its loans are still shown

### Requirement: Restore drone
The system SHALL restore a drone from the trash with its loans and its defect (REQ-034).

#### Scenario: Restore a drone
- **GIVEN** "TELLO-07" with a returned loan is in the trash
- **WHEN** "TELLO-07" is restored
- **THEN** "TELLO-07" is listed again with its status
- **AND** its returned loan is still in the history

#### Scenario: Drone is not in the trash
- **GIVEN** "TELLO-08" is not in the trash
- **WHEN** "TELLO-08" is restored
- **THEN** the request is answered as not found

### Requirement: Delete drone permanently
The system SHALL delete a drone from the trash for good (REQ-034). The user SHALL choose whether its loans stay in the history under the drone's name or are deleted with it. Only a drone in the trash without an active loan can be deleted permanently.

#### Scenario: Keep the drone history
- **GIVEN** "TELLO-07" with a returned loan by "Group 3" is in the trash
- **WHEN** "TELLO-07" is deleted permanently and the history is kept
- **THEN** "TELLO-07" is no longer stored and not in the trash
- **AND** the history still shows the loan of "TELLO-07" by "Group 3"

#### Scenario: Delete the drone with the history
- **GIVEN** "TELLO-07" with a returned loan is in the trash and "TELLO-08" has a returned loan
- **WHEN** "TELLO-07" is deleted permanently together with its history
- **THEN** "TELLO-07" and its loans are no longer stored
- **AND** the history still shows the loan of "TELLO-08"

#### Scenario: Drone is not in the trash for good
- **GIVEN** "TELLO-08" is not in the trash
- **WHEN** "TELLO-08" is deleted permanently
- **THEN** the deletion is rejected

#### Scenario: No choice about the drone history
- **GIVEN** "TELLO-07" is in the trash
- **WHEN** "TELLO-07" is deleted permanently without saying what happens to its history
- **THEN** the deletion is rejected

### Requirement: Empty the drone trash
The system SHALL delete all drones in the trash permanently at once after a confirmation, in one step that deletes either all of them or none (REQ-034). Like a single permanent delete, it SHALL require one choice for all of them whether their loans stay in the history or are deleted too.

#### Scenario: Empty the drone trash and keep the history
- **GIVEN** "TELLO-07" with a returned loan and "TELLO-08" are in the trash and "TELLO-09" is not
- **WHEN** the drone trash is emptied and the history is kept
- **THEN** the trash is empty and "TELLO-09" is still listed
- **AND** the history still shows the loan of "TELLO-07"

#### Scenario: Empty the drone trash with the history
- **GIVEN** "TELLO-07" with a returned loan is in the trash
- **WHEN** the drone trash is emptied together with the history
- **THEN** the trash is empty and the loan of "TELLO-07" is no longer stored

#### Scenario: No choice about the history when emptying
- **WHEN** the drone trash is emptied without saying what happens to the history
- **THEN** the request is rejected

### Requirement: No changes to a drone in the trash
The system SHALL reject renaming a drone in the trash and reporting or repairing its defect (REQ-034). The drone has to be restored first.

#### Scenario: Change a drone in the trash
- **GIVEN** "TELLO-07" is in the trash
- **WHEN** "TELLO-07" is renamed, a defect is reported or it is repaired
- **THEN** each change is rejected with a message that "TELLO-07" is in the trash

### Requirement: Drone QR code
The detail page of a drone SHALL show a QR code with the address of the loan page for this drone, together with the drone name, and SHALL offer to print it as a label (REQ-026). When the address of a loaned drone is opened, the loan page SHALL open the return of its active loan right away (REQ-046); an available drone is chosen in the loan form, and for a defective one the page says why it cannot be loaned.

#### Scenario: QR code of a loaned drone
- **GIVEN** "TELLO-08" is loaned to "Group 3"
- **WHEN** the address from the QR code of "TELLO-08" is opened
- **THEN** the return dialog of this loan opens with the loaned quantities

#### Scenario: Show the QR code
- **GIVEN** the drone "TELLO-07" exists
- **WHEN** the details of "TELLO-07" are shown
- **THEN** a QR code with the address of the loan page for "TELLO-07" is shown with the name "TELLO-07"

#### Scenario: Print a label
- **GIVEN** the details of "TELLO-07" are shown
- **WHEN** the user prints the label
- **THEN** the printout contains only the QR code and the name "TELLO-07"

### Requirement: Damage history
The system SHALL keep every reported defect of a drone as an entry of its damage history with the reporting student group, the description, the day it was reported and, once repaired, the day of the repair (REQ-042). A repair SHALL keep the entry. The detail page of a drone and of a student group SHALL show its damage history, the newest report first. A student group deleted for good SHALL keep its name in the history; a drone deleted for good SHALL take its damage history with it.

#### Scenario: Repaired defect stays in the history
- **GIVEN** "Group 3" reported the defect "Motor 3" for "TELLO-07" on 19.08.2026
- **WHEN** "TELLO-07" is marked as repaired on 21.08.2026
- **THEN** the damage history of "TELLO-07" shows "Motor 3" by "Group 3", reported on 19.08.2026 and repaired on 21.08.2026

#### Scenario: Defect from a return
- **GIVEN** "TELLO-07" is loaned to "Group 3"
- **WHEN** the loan is returned with the defect "Propeller gebrochen"
- **THEN** the damage history of "Group 3" shows the open defect "Propeller gebrochen" of "TELLO-07"

#### Scenario: Group deleted for good
- **GIVEN** "Group 3" reported a defect for "TELLO-07"
- **WHEN** "Group 3" is deleted for good
- **THEN** the damage history of "TELLO-07" still shows "Group 3" as the reporting group

### Requirement: Drone timeline
The detail page of a drone SHALL show its loans and damage reports on a timeline (REQ-051): every loan is a bar from the loan to the return in the colour of its student group, an active loan runs to today in stripes, and every damage report is a red mark on its day; an open one blinks. A legend names the groups. A drone without loans and damage reports SHALL show no timeline.

#### Scenario: Drone with two loans and one damage report
- **GIVEN** "TELLO-07" was loaned to "Group 3" and is now loaned to "Group 4", and "Group 4" reported a damage
- **WHEN** the detail page of "TELLO-07" is opened
- **THEN** the timeline shows a bar for "Group 3", a striped bar for "Group 4" up to today and a red mark on the day of the report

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
