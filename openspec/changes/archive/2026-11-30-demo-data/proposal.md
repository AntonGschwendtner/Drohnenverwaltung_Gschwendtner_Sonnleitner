# Proposal

## Why

To present the app or try a page, the team has to create drones, groups, loans, defects and reservations by hand first, and some states cannot be created by hand at all: an overdue loan, a long-running loan or a history of past months need dates in the past. The team wants one step that fills the app so that every page shows what it can do.

## What Changes

- **Demo data (REQ-055).** Starting the backend with the option `--demo-data` fills an empty database with demo data and ends; the next normal start shows it.
- The demo data covers every state the pages show: available, loaned and defective drones and a drone in the trash; student groups with members and a leader, a group without members and a group in the trash; active loans that are normal, due today, overdue and long-running; returned loans of several months with missing accessories, notes and the kept names of a deleted drone and a deleted group; a damage history with open and repaired defects; reservations for today, including one for a loaned drone, and for the coming days.
- All dates follow the day of the start, so the marks are right on any day.
- A database that already contains data stays unchanged; the start says so and ends with an error code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deployment`: the option `--demo-data` fills an empty database with demo data.

## Impact

- Backend: new `Demo/DemoData.cs`, option handled in `Program.cs`, API test for the scenarios.
- Docs: REQ-055 in `docs/requirements.md`, README section "Testdaten".
- No change to the domain rules, the API or the frontend.
