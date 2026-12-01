# Anforderungen: Drohnenverwaltung

Drohnen und Zubehör werden an Schülergruppen ausgeliehen. Die Anwendung ersetzt den Zettel an der Schranktür und macht nachvollziehbar, welche Drohnen es gibt, wer was ausgeliehen hat und welche Ausleihen es in der Vergangenheit gab.

Dieses Dokument ist der Input für OpenSpec. Die Begriffe stehen in [domain-model.md](domain-model.md).

## REQ-001 Drohne anlegen

The system SHALL allow a drone to be created with a name and a free-text description.

**Scenario: Create a drone**
- GIVEN no drone named "TELLO-07" exists
- WHEN a drone is created with the name "TELLO-07" and the description "SSID: TELLO-9FA21B, rechter Propellerschutz beschädigt"
- THEN the drone is stored
- AND the drone is available

**Scenario: Name is missing**
- WHEN a drone is created without a name
- THEN the creation is rejected

**Scenario: Name already exists**
- GIVEN a drone named "TELLO-07" exists
- WHEN another drone is created with the name "TELLO-07"
- THEN the creation is rejected

## REQ-002 Drohnen anzeigen

The system SHALL list all drones with name, status and description. The status SHALL be Available or Loaned and SHALL follow from the active loan.

**Scenario: Drone without an active loan**
- GIVEN the drone "TELLO-07" has no active loan
- WHEN the drones are listed
- THEN "TELLO-07" is shown as Available

**Scenario: Drone with an active loan**
- GIVEN the drone "TELLO-07" has an active loan
- WHEN the drones are listed
- THEN "TELLO-07" is shown as Loaned

## REQ-003 Schülergruppe anlegen

The system SHALL allow a student group to be created with a name and SHALL list all student groups, so that a group can be chosen for a loan.

**Scenario: List student groups**
- GIVEN the student group "Group 3" exists
- WHEN the student groups are listed
- THEN the list contains "Group 3"

**Scenario: Create a student group**
- GIVEN no student group named "Group 3" exists
- WHEN a student group is created with the name "Group 3"
- THEN the student group is stored

**Scenario: Name is missing**
- WHEN a student group is created without a name
- THEN the creation is rejected

**Scenario: Name already exists**
- GIVEN a student group named "Group 3" exists
- WHEN another student group is created with the name "Group 3"
- THEN the creation is rejected

## REQ-004 Drohne ausleihen

An available drone SHALL be loaned to a student group. The loan date SHALL be set by the system.

**Scenario: Loan an available drone**
- GIVEN the drone "TELLO-07" is available
- AND the student group "Group 3" exists
- WHEN "TELLO-07" is loaned to "Group 3"
- THEN an active loan is created with the current date as loan date
- AND "TELLO-07" is Loaned

**Scenario: Unknown drone or student group**
- WHEN a loan is created for a drone or student group that does not exist
- THEN the loan is rejected

## REQ-005 Keine doppelte Ausleihe

A drone SHALL have at most one active loan.

**Scenario: Drone is already loaned**
- GIVEN "TELLO-07" already has an active loan
- WHEN another group tries to loan it
- THEN the loan is rejected
- AND the existing loan stays unchanged

## REQ-006 Zubehör ausleihen

A loan SHALL be able to include batteries and propellers as quantities. Quantities SHALL be whole numbers greater than or equal to 0. Accessories SHALL NOT be tracked individually.

**Scenario: Loan with accessories**
- GIVEN the drone "TELLO-07" is available
- AND the student group "Group 3" exists
- WHEN "TELLO-07" is loaned to "Group 3" with 4 batteries and 8 propellers
- THEN the active loan contains 4 batteries and 8 propellers

**Scenario: Quantity of zero**
- WHEN a drone is loaned with 0 batteries and 0 propellers
- THEN the loan is created

**Scenario: Negative quantity**
- WHEN a drone is loaned with -1 batteries
- THEN the loan is rejected

**Scenario: Quantity is not a whole number**
- WHEN a drone is loaned with 1.5 propellers
- THEN the loan is rejected

**Scenario: Unknown accessory type**
- WHEN a drone is loaned with an accessory type other than Battery or Propeller
- THEN the loan is rejected

**Scenario: Accessory type appears twice**
- WHEN a drone is loaned with two separate battery entries
- THEN the loan is rejected

## REQ-007 Aktive Ausleihen anzeigen

The system SHALL list all active loans with student group, drone, number of batteries, number of propellers and loan date.

**Scenario: List active loans**
- GIVEN "TELLO-07" is loaned to "Group 3" with 4 batteries and 8 propellers on 19.08.2026
- WHEN the active loans are listed
- THEN the list shows Group 3, TELLO-07, 4, 8 and 19.08.2026

**Scenario: Returned loan is not active**
- GIVEN a loan has been returned
- WHEN the active loans are listed
- THEN the returned loan is not shown

## REQ-008 Ausleihe zurückgeben

An active loan SHALL be able to be returned. The return SHALL change the loan from Active to Returned and make the drone available again.

**Scenario: Return a loan**
- GIVEN "TELLO-07" is loaned to "Group 3"
- WHEN the loan is returned
- THEN the loan is marked as returned
- AND "TELLO-07" becomes available again

**Scenario: Loan is already returned**
- GIVEN a loan has been returned
- WHEN the loan is returned again
- THEN the return is rejected
- AND the return date stays unchanged

## REQ-009 Rückgabedatum speichern

The system SHALL store the return date of a loan. The return date SHALL be set by the system.

**Scenario: Return date is stored**
- GIVEN "TELLO-07" is loaned to "Group 3"
- WHEN the loan is returned
- THEN the current date is stored as return date

**Scenario: Active loan has no return date**
- WHEN a loan is created
- THEN the loan has no return date

## REQ-010 Ausleihhistorie anzeigen

Returned loans SHALL stay stored and SHALL NOT be deleted, except when a student group (REQ-033) or a drone (REQ-034) is deleted for good together with its history, the history is deleted (REQ-040) or the general reset deletes it (REQ-038). The system SHALL list past loans with student group, drone, accessory quantities, loan date and return date.

**Scenario: Returned loan stays in the history**
- GIVEN "TELLO-07" was loaned to "Group 3" with 4 batteries and 8 propellers
- WHEN the loan is returned
- AND the loan history is listed
- THEN the history shows the loan with its accessories, loan date and return date

**Scenario: Same drone is loaned again**
- GIVEN a returned loan of "TELLO-07" exists
- WHEN "TELLO-07" is loaned again
- THEN the returned loan stays unchanged in the history

## REQ-011 Listen durchsuchen und filtern

The user SHALL be able to narrow the drone list by name and status, the student group list by name and the loan history by drone or student group. The search SHALL ignore upper and lower case. A search without a match SHALL show a hint instead of an empty table.

**Scenario: Search drones by name**
- GIVEN the drones "TELLO-07" and "MAVIC-02" exist
- WHEN the user searches for "tello"
- THEN only "TELLO-07" is shown

## REQ-012 Leihdauer anzeigen

The system SHALL show for every active loan how many full days it has been running. A loan running longer than 7 days SHALL be marked as long-running.

**Scenario: Long-running loan**
- GIVEN "TELLO-07" was loaned to "Group 3" 9 days ago
- WHEN the active loans are listed
- THEN the loan shows 9 days and is marked as long-running

## REQ-013 Rückgabe bestätigen

Before a loan is returned, the system SHALL ask for confirmation and name the drone and the student group. Cancelling SHALL leave the loan active.

**Scenario: Cancel the return**
- GIVEN "TELLO-07" is loaned to "Group 3"
- WHEN the user chooses Return and then cancels
- THEN the loan stays active

## REQ-014 Statusübersicht

The drone page SHALL show the number of all drones, of available drones and of loaned drones.

**Scenario: Overview after a loan**
- GIVEN three drones exist and one of them is loaned
- WHEN the drone page is shown
- THEN the overview shows 3 drones, 2 available and 1 loaned

## Weitere Anforderungen (REQ-015 bis REQ-058)

Diese Anforderungen sind als OpenSpec-Changes beschlossen und alle umgesetzt (Stand 2026-11-25). Die vollständigen Szenarien stehen in den Delta-Specs des jeweiligen Change unter `openspec/changes/<change>/specs/`.

| REQ | Titel | Kurz | Change |
|---|---|---|---|
| REQ-015 | Drohne bearbeiten | Name und Beschreibung ändern, Name bleibt eindeutig | `manage-drones-and-groups` |
| REQ-016 | Drohne löschen | Verschiebt seit REQ-034 in den Papierkorb | `manage-drones-and-groups` |
| REQ-017 | Schülergruppe bearbeiten und löschen | Löschen verschiebt seit REQ-033 in den Papierkorb | `manage-drones-and-groups` |
| REQ-018 | Drohnendetails | Aktive Ausleihe und alle früheren Ausleihen einer Drohne | `drone-and-group-details` |
| REQ-019 | Gruppendetails | Aktive und frühere Ausleihen einer Gruppe | `drone-and-group-details` |
| REQ-020 | Listen sortieren | Klick auf die Spaltenüberschrift, zweiter Klick dreht um | `drone-and-group-details` |
| REQ-021 | Notiz zur Ausleihe | Optional, höchstens 500 Zeichen | `loan-notes-and-due-dates` |
| REQ-022 | Geplantes Rückgabedatum | Optional, nicht vor dem Ausleihdatum; danach überfällig | `loan-notes-and-due-dates` |
| REQ-023 | Rückgabe mit Prüfung | Zurückgegebene Mengen, Fehlteile in der Historie | `return-check-and-damage` |
| REQ-024 | Schaden melden | Status Defective, nicht ausleihbar, reparieren macht verfügbar | `return-check-and-damage` |
| REQ-025 | Historie exportieren und drucken | CSV für Excel, Druckansicht für PDF | `export-and-qr-codes` |
| REQ-026 | QR-Code pro Drohne | Öffnet die Ausleihe mit dieser Drohne | `export-and-qr-codes` |
| REQ-027 | Reservierung anlegen | Eine Drohne für eine Gruppe an einem Tag, höchstens eine pro Tag; nicht für defekte Drohnen oder im Papierkorb; reservierte Drohnen und Gruppen kommen nicht in den Papierkorb | `reservations` |
| REQ-028 | Reservierungen anzeigen und stornieren | Heute und später, früheste zuerst | `reservations` |
| REQ-029 | Reservierung beim Ausleihen beachten | Am reservierten Tag nur für die reservierende Gruppe | `reservations` |
| REQ-030 | Statistiken | Summen, pro Drohne und pro Gruppe, für einen Zeitraum | `lending-statistics` |
| REQ-031 | Mitglieder und Gruppenleiter | Namen der Personen einer Gruppe, ein Gruppenleiter, Knopf „Mitglieder“ in der Gruppenliste | `student-group-members` |
| REQ-032 | Docker-Container | Frontend und Backend in einem Container `drohnenverwaltung`, Daten im Volume | `docker-container` |
| REQ-033 | Papierkorb für Schülergruppen | Löschen verschiebt in den Papierkorb; wiederherstellen oder endgültig löschen, mit oder ohne Historie | `student-group-trash` |
| REQ-034 | Papierkorb für Drohnen | Wie REQ-033: Papierkorb, wiederherstellen, endgültig löschen mit oder ohne Historie | `drone-trash` |
| REQ-035 | Fälligkeit markieren | „Heute fällig“ und „Seit X Tagen überfällig“, farbig in der Liste der aktiven Ausleihen | `due-marks-and-today` |
| REQ-036 | Startseite „Heute“ | Kennzahlen, überfällige, heute fällige und lange Ausleihen auf einen Blick | `due-marks-and-today` |
| REQ-037 | Einstellungen als Pop-up | Sprache und Hell/Dunkel, X schließt ohne Änderung, „Übernehmen“ wendet an, Adresse bleibt gleich | `settings-and-data` |
| REQ-038 | Generalreset | Ankreuzen: alle Drohnen zurückgeben, alle Drohnen löschen, alle Schülergruppen löschen, ganze Historie löschen | `settings-and-data` |
| REQ-039 | Backup und Wiederherstellen | Ganze Datenbank als Datei herunterladen und wieder einspielen | `settings-and-data` |
| REQ-040 | Historie löschen | Knopf auf der Historienseite, löscht alle zurückgegebenen Ausleihen | `settings-and-data` |
| REQ-041 | Auf einem Server betreiben | Port und Image per `.env`, fertiges Image für amd64 und arm64 aus GitHub, Health-Check `/api/health` | `docker-server` |
| REQ-042 | Schadens-Historie | Jeder gemeldete Schaden bleibt mit Gruppe, Datum und Reparaturdatum erhalten; sichtbar auf den Detailseiten von Drohne und Schülergruppe | `defect-history` |
| REQ-043 | Seitenwechsel startet oben | Beim Wechsel zwischen den Seiten beginnt die neue Seite ganz oben; Zurück und Vor stellen die alte Position wieder her | `defect-history` |
| REQ-044 | Erfolgsmeldungen | Kurze Meldung unten rechts nach jeder erfolgreichen Aktion, verschwindet von selbst | `ux-polish` |
| REQ-045 | Heute als Ampel | Kacheln auf der Startseite leuchten in ihrer Farbe, sobald sie etwas zählen | `ux-polish` |
| REQ-046 | Rückgabe per QR-Code | Der QR-Code einer ausgeliehenen Drohne öffnet direkt ihre Rückgabe | `ux-polish` |
| REQ-047 | Leere Listen mit erstem Schritt | Zeichnung einer schwebenden Drohne, Knopf „Erste Drohne/Gruppe anlegen“ | `design-polish` |
| REQ-048 | Laden als Radar | Drehender Radarstrahl über den Platzhaltern | `design-polish` |
| REQ-049 | Lebendige Status-Lichter | Verfügbar atmet, Defekt blinkt, Überfällig glüht; still bei reduzierter Bewegung | `design-polish` |
| REQ-050 | Gefährliche Fragen in Rot | Roter Warnstreifen und roter Knopf bei allem, was sich nicht rückgängig machen lässt | `design-polish` |
| REQ-051 | Zeitstrahl einer Drohne | Ausleihen als farbige Balken je Gruppe, Schäden als rote Markierungen | `design-polish` |
| REQ-052 | Drohnen als Kacheln | Liste oder Kacheln (seit REQ-056 in den Einstellungen), Kacheln zeigen Gruppe, Tage und Fälligkeit | `design-polish` |
| REQ-053 | Wochenübersicht der Reservierungen | Drohnen × Tage, freier Tag füllt das Formular | `design-polish` |
| REQ-054 | Schülergruppen als Kacheln | Gleiche Ansicht wie bei Drohnen, Kacheln zeigen Leiter, Mitglieder und ausgeliehene Drohnen | `design-polish` |
| REQ-055 | Testdaten | Start mit `--demo-data` füllt eine leere Datenbank so, dass jede Seite etwas zeigt; Daten richten sich nach dem heutigen Tag | `demo-data` |
| REQ-056 | Ansicht in den Einstellungen | Liste oder Kacheln wird in den Einstellungen gewählt und gilt auf allen Seiten mit Kacheln; die Umschalter auf den Seiten entfallen | `view-in-settings` |
| REQ-057 | Kacheln überall | Mit der Ansicht Kacheln auch aktive Ausleihen, Historie und Reservierungen als Kacheln; Wochenübersicht bleibt Raster, Druck bleibt Tabelle | `tiles-everywhere` |
| REQ-058 | Spaltentitel bleiben sichtbar | In der Listenansicht bleiben die Spaltentitel beim Scrollen direkt unter dem Header stehen | `sticky-table-headers` |

## Out of Scope

- Login, Benutzerkonten und Rollen
- Einzelinventarisierung von Akkus (BAT-001 ...)
- Weitere Daten zu Mitgliedern als den Namen (Klasse, E-Mail), Konten für Mitglieder und Gruppenleiter
- Festhalten, welches Mitglied eine Drohne genommen hat; eine Ausleihe gehört der ganzen Gruppe
- Automatisches Leeren der Papierkörbe, einzelne Ausleihen aus der Historie löschen
- Export anderer Listen (Drohnen, Gruppen) und Excel-Dateien (`.xlsx`); exportiert wird nur die Historie als CSV
- Ein PDF, das der Server erzeugt; PDF entsteht über den Druckdialog des Browsers
- QR-Codes in der App scannen; das übernimmt die Kamera des Handys, der Code ist ein normaler Link
- HTTPS im Container, Veröffentlichen des Images in einer Registry, automatische Builds in CI und Backups des Volumes

Diese Punkte kommen bei Bedarf später als eigener Change Request.

Am 2026-11-12 in den Scope aufgenommen: Reservierungen im Voraus (`reservations`), Schadensverwaltung und Rückgabedifferenzen (`return-check-and-damage`), Exporte (`export-and-qr-codes`) sowie Auswertungen und Statistiken (`lending-statistics`).

## Entscheidungen zu offenen Punkten

Die Folien lassen diese Punkte offen. So sind sie hier festgelegt:

| Punkt | Entscheidung | Grund |
|---|---|---|
| Doppelte Namen | Drohnen und Gruppen haben eindeutige Namen | Die Listen zeigen nur den Namen, zwei gleiche "TELLO-07" wären nicht unterscheidbar |
| Datum | Ausleih- und Rückgabedatum setzt das System | Ein eingegebenes Datum könnte die Historie verfälschen |
| Ausleihe ohne Zubehör | Erlaubt, Mengen ab 0 | REQ-006 erlaubt Mengen >= 0 |
| Mengen beim Zurückgeben | Werden erfasst, Standard ist die ausgeliehene Menge | REQ-023 |
| Lange Ausleihe | Ab mehr als 7 vollen Tagen | Eine Schulwoche plus Wochenende |
| Statusübersicht | Zählt nur den aktuellen Bestand | Keine Auswertung über die Zeit, das macht REQ-030 |
| Umbenennen | Die Historie zeigt den aktuellen Namen | Kein Kopieren der Namen in jede Ausleihe |
| Überfällig und lange Ausleihe | Mit geplantem Rückgabedatum ersetzt „überfällig“ die 7-Tage-Markierung | Das vereinbarte Datum ist aussagekräftiger |
| Reservieren | Verliehene Drohnen ja (mit Hinweis), defekte nicht | Eine Rückgabe vor dem Termin ist möglich, eine Reparatur ungewiss |
| Löschen mit Reservierungen | Wird abgelehnt | Eine Gruppe verliert sonst still ihre Reservierung |
| Schuljahr | Beginnt am 1. September | Österreichisches Schuljahr |

## Prüfbeispiel

Jede Spec wird gegen dieses Beispiel geprüft:

```text
Student Group:  Group 3
Drone:          TELLO-07
Loan Date:      19.08.2026
Status:         Active
Accessories:    4 Batteries, 8 Propellers
```

Nach der Rückgabe ändern sich nur Status und ReturnDate. Der Datensatz bleibt bestehen.
