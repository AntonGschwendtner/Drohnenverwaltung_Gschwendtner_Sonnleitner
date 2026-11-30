# Proposal

## Why

The drone page and the student group page each have their own switch between list and tiles, and each remembers its own choice. The team wants one place for this choice: the settings, next to language and mode, and the chosen view everywhere.

## What Changes

- **View in the settings (REQ-056).** The settings dialog offers the view "List" or "Tiles". "Apply" uses it on every page with tiles: drones, student groups and both trashes. The X closes without changing it.
- The switch between list and tiles is removed from the drone page and the student group page.
- The choice is remembered in the browser under one key; the former keys of the two pages are no longer read.
- Editing from a tile still switches that page to the list for editing; the setting itself stays unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `settings`: the dialog offers the view.
- `drone`: the tile view follows the settings; no switch on the page.
- `student-group`: the tile view follows the settings; no switch on the page.

## Impact

- Frontend: new `view.service.ts`, settings dialog, drone and group pages, `shared/view-toggle.ts` removed, styles, translations, component tests.
- Docs: REQ-056 in `docs/requirements.md`, README.
- No change to the backend.
