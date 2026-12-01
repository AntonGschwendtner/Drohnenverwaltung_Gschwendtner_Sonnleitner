# Proposal

## Why

In the list view the column titles of a long list, such as the history with many loans, scroll out of sight. Further down nobody knows any more which number is the batteries and which the propellers.

## What Changes

- **Column titles stay visible (REQ-058).** When a list in the list view is scrolled, its column titles stay at the top of the screen, right below the header, until the list ends. Sorting by a title still works there.
- Applies to every list of the app in the list view: drones, student groups, both trashes, active loans, history, reservations, statistics and the lists on the detail pages.
- Not affected: the tiles, the narrow screen (where each row is a card with its own labels), the week overview of the reservations (it scrolls sideways in its own frame) and printing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `interface`: column titles stay visible while scrolling.

## Impact

- Frontend: styles, header height measured in `app.ts`, component test.
- Docs: REQ-058 in `docs/requirements.md`.
- No change to the backend.
