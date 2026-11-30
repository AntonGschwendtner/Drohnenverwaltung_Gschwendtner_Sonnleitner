# Proposal

## Why

The view "Tiles" from the settings (REQ-056) only changes the drone and student group pages. The active loans, the loan history and the upcoming reservations stay rows. The team wants the whole app in tiles once tiles are chosen, wherever tiles make sense.

## What Changes

- **Tiles for loans, history and reservations (REQ-057).** With the view "Tiles":
  - the active loans on the loan page are tiles with the drone, the group, the days, the accessories, loan and due date, the marks overdue, due today and long loan, the note and the return button;
  - the loan history shows one tile per returned loan with drone, group, loan and return date, the accessories with what is missing, the planned date and the note;
  - the upcoming reservations are tiles with the day, the mark "Today", drone, group, the note "loaned right now" and the cancel button.
- Search in the history applies to the tiles as well. Sorting by column headers stays in the list; the tiles keep the default order of the page.
- Printing the history still prints the table, also with tiles.
- Not changed, because tiles would not help there: the forms, the week overview of the reservations (already a grid of days), the today page (already tiles and short lists), the statistics with their rankings, and the loan lists on the detail pages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `loan`: active loans and the history follow the view from the settings.
- `reservation`: the upcoming reservations follow the view from the settings.

## Impact

- Frontend: loan, history and reservation pages, styles, component tests.
- Docs: REQ-057 in `docs/requirements.md`, README.
- No change to the backend.
