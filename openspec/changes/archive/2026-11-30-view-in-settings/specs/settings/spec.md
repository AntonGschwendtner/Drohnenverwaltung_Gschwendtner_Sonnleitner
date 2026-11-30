## MODIFIED Requirements

### Requirement: Settings dialog
The settings SHALL open as a dialog in the middle of the screen from a button in the header, without changing the address (REQ-037). An X at the top right SHALL close it without changes; "Apply" SHALL apply the choices and close it. The dialog SHALL offer the language (German, English), the mode (light, dark) and the view (list, tiles); the view applies to every page with tiles (REQ-056).

#### Scenario: Open the settings
- **GIVEN** the drone page is open
- **WHEN** the user clicks the settings button
- **THEN** the settings dialog is shown
- **AND** the address of the page stays the same

#### Scenario: Close without changes
- **GIVEN** the settings dialog is open in English and the user chose German
- **WHEN** the user clicks the X
- **THEN** the dialog closes and the app stays in English

#### Scenario: Apply language and mode
- **GIVEN** the settings dialog is open in English and light mode
- **WHEN** the user chooses German and dark mode and clicks "Apply"
- **THEN** the dialog closes and the app is shown in German and dark mode

#### Scenario: Apply the view
- **GIVEN** the view is "List"
- **WHEN** the user chooses "Tiles" in the settings and clicks "Apply"
- **THEN** the drone page and the student group page show tiles
- **AND** the next visit of the app still shows tiles
