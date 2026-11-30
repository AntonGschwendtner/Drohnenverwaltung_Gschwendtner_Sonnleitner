# Drohnenverwaltung

Eine Web-Anwendung, mit der Drohnen und ihr Zubehör an Gruppen verliehen werden. Sie zeigt auf einen Blick, welche Drohnen verfügbar sind, wer gerade was ausgeliehen hat, was heute zurückkommen muss und was überfällig ist. Ausleihen, Schäden und Reservierungen bleiben dauerhaft nachvollziehbar, statt auf einem Zettel zu stehen, der irgendwann verloren geht.

## Was die Anwendung kann

### Drohnen und Gruppen
- Drohnen mit Namen und Beschreibung anlegen, zum Beispiel mit der WLAN-SSID oder bekannten Mängeln. Der Status (**Available**, **Loaned** oder **Defective**) ergibt sich automatisch aus Ausleihen und Schäden und wird nie von Hand gesetzt.
- Gruppen anlegen und ihre Mitglieder mit Namen festhalten, einschließlich eines Gruppenleiters. Die Suche findet Gruppen auch über ihre Mitglieder.
- Drohnen und Gruppen direkt in der Liste bearbeiten.
- Drohnen und Schülergruppen wahlweise als Liste oder als **Kacheln** anzeigen, auch im Papierkorb; die Ansicht wird in den Einstellungen gewählt. Drohnen-Kacheln zeigen, welche Gruppe die Drohne gerade hat; Gruppen-Kacheln zeigen Leiter, Mitglieder und welche Drohnen die Gruppe gerade hat, jeweils mit „fällig“ oder „überfällig“.
- Eine Detailseite für jede Drohne und jede Gruppe mit der aktiven Ausleihe, allen früheren Ausleihen und der Schadens-Historie. Bei Drohnen zeigt ein **Zeitstrahl** alle Ausleihen als farbige Balken je Gruppe und Schäden als rote Markierungen.
- **Papierkorb:** Gelöschte Drohnen und Gruppen landen zuerst im Papierkorb. Dort lassen sie sich wiederherstellen, einzeln endgültig löschen oder mit „Papierkorb leeren“ alle auf einmal entfernen. Dabei entscheidet man, ob ihre Ausleihen in der Historie bleiben.

### Ausleihen und Rückgabe
- Eine verfügbare Drohne an eine Gruppe ausleihen, mit der Anzahl an Akkus und Propellern, einer Notiz (zum Beispiel das Projekt) und optional einem geplanten Rückgabedatum. Die Auswahl zeigt nur verfügbare Drohnen.
- Doppelte Ausleihen derselben Drohne werden abgelehnt, auch wenn zwei Anfragen gleichzeitig ankommen.
- Bei jeder aktiven Ausleihe steht, seit wie vielen Tagen sie läuft. „Heute fällig“ wird orange markiert, „Seit X Tagen überfällig“ rot. Ausleihen ohne geplantes Datum gelten nach 7 Tagen als „Long loan“.
- Bei der Rückgabe fragt ein Dialog nach und erfasst die zurückgegebenen Akkus und Propeller. Fehlteile stehen danach in der Historie.
- Ausleih- und Rückgabedatum setzt immer das System.

### Schäden
- Einen Schaden melden: bei der Rückgabe, in der Drohnenliste oder auf der Detailseite der Drohne. Dabei wird immer festgehalten, welche Gruppe ihn gemeldet hat. Bei der Rückgabe ist das automatisch die Gruppe der Ausleihe.
- Eine defekte Drohne lässt sich erst wieder ausleihen oder reservieren, wenn sie als „Repaired“ markiert wurde.
- Die **Schadens-Historie** behält jeden Schaden mit Gruppe, Beschreibung, Meldedatum und Reparaturdatum. So sieht man, welche Drohne öfter Probleme macht und welche Gruppe was gemeldet hat.

### Reservierungen
- Eine Drohne für eine Gruppe an einem bestimmten Tag freihalten. An diesem Tag kann nur diese Gruppe sie ausleihen.
- Eine **Wochenübersicht** zeigt alle Drohnen und Tage auf einen Blick. Ein Klick auf einen freien Tag trägt Drohne und Datum ins Formular ein.
- Die Drohnenliste und das Ausleihformular zeigen die nächste Reservierung, die Startseite die Reservierungen von heute.
- Eine reservierte Drohne oder Gruppe kommt erst nach dem Stornieren in den Papierkorb.

### Überblick
- **Heute** (Startseite): aktive, heute fällige und überfällige Ausleihen, die verfügbaren Drohnen und was heute zu tun ist. Die Kacheln oben leuchten in Ampelfarben, sobald sie etwas zählen.
- **Historie:** alle zurückgegebenen Ausleihen, durchsuchbar nach Drohne oder Gruppe. Sie lässt sich als CSV-Datei für Excel exportieren (Strichpunkt als Trennzeichen, Umlaute korrekt) oder drucken bzw. als PDF speichern.
- **Statistik:** Anzahl der Ausleihen, noch aktive Ausleihen und die durchschnittliche Dauer, jeweils seit 1. September, für die letzten 30 Tage oder gesamt. Dazu Balken je Drohne und je Gruppe.
- Alle Listen lassen sich durchsuchen und per Klick auf den Spaltenkopf sortieren.
- Nach jeder erfolgreichen Aktion gleitet unten rechts kurz eine Bestätigung herein und wieder hinaus, zum Beispiel „TELLO-07 ist an Gruppe Adler ausgeliehen.“
- Auf dem Handy werden alle Tabellen zu Karten.
- Leere Listen zeigen eine schwebende Drohne und den ersten Schritt, beim Laden dreht sich ein Radar, die Status-Lichter bewegen sich leicht, und alles, was sich nicht rückgängig machen lässt, fragt mit rotem Warnstreifen nach.
- **QR-Etiketten:** Auf der Detailseite jeder Drohne steht ein QR-Code, der sich als Etikett für den Koffer drucken lässt. Mit dem Handy gescannt, öffnet er die Ausleihe mit dieser Drohne schon ausgewählt. Ist die Drohne gerade ausgeliehen, öffnet er direkt ihre Rückgabe.

### Einstellungen
Das Zahnrad oben rechts öffnet die Einstellungen:
- Sprache Deutsch oder Englisch. Auch die Meldungen des Backends kommen in der gewählten Sprache.
- Heller oder dunkler Modus.
- **Ansicht** Liste oder Kacheln. Sie gilt nach „Übernehmen“ überall, wo Kacheln Sinn ergeben: Drohnen, Schülergruppen, beide Papierkörbe, aktive Ausleihen, Historie und Reservierungen. Die Wochenübersicht bleibt ein Raster, gedruckt wird die Historie immer als Tabelle.
- **Generalreset:** Jeder Teil lässt sich einzeln ankreuzen:
  - alle Drohnen zurückgeben
  - alle Drohnen löschen
  - alle Gruppen löschen
  - die ganze Historie löschen
  - die ganze Schadens-Historie löschen

  Offene Schäden bleiben dabei immer erhalten.
- **Backup:** Die ganze Datenbank als Datei herunterladen und später wieder einspielen.

Reset und Wiederherstellen fragen vorher noch einmal nach.

> **Nur in einem internen Netz betreiben.** Die Anwendung hat kein Login. Wer sie erreicht, kann auch den Generalreset auslösen oder ein Backup herunterladen und einspielen. Sie gehört deshalb nicht offen ins Internet.

Nicht enthalten sind Login und Rollen sowie einzeln erfasste Akkus.

## Technik

```text
Angular-Frontend (frontend/drone-inventory-ui)
    |
    | REST/JSON
    v
ASP.NET Core 10 Web API (backend/DroneInventory.Api)
    |
    v
Entity Framework Core mit SQLite
```

Die Regeln und die Validierung liegen im Backend. Das Frontend zeigt die Meldungen des Backends an und greift nie direkt auf die Datenbank zu.

## Starten

### Mit Docker (empfohlen)

Frontend und Backend laufen zusammen in einem Container `drohnenverwaltung`. Dafür braucht es nur Docker.

```powershell
docker compose up --build -d
```

Danach http://localhost:8080 öffnen. Das Backend liefert die App und die REST-API unter derselben Adresse aus. Seiten wie `/drones/7` und die Links aus den QR-Codes (`/loans?drone=7`) öffnen direkt die richtige Seite. Beim ersten Start ist die Datenbank leer.

- Die Datenbank liegt im Docker-Volume `drohnenverwaltung-data`. Sie bleibt bei `docker compose down`, beim Neustart und bei einem neuen Image erhalten. Erst `docker compose down -v` löscht sie.
- Nach Änderungen am Code baut `docker compose up --build -d` das Image neu.
- `docker compose logs -f` zeigt die Ausgabe des Backends, `docker compose down` hält den Container an.
- **QR-Codes mit dem Handy:** Das Handy muss im selben Netz sein und die App über die Adresse des Rechners erreichen, zum Beispiel http://192.168.0.15:8080 (die eigene Adresse zeigt `ipconfig`). Wird die App am Rechner über diese Adresse geöffnet, enthalten die QR-Etiketten einen Link, den das Handy erreicht. Eventuell muss die Firewall Port 8080 freigeben.

### Auf einem Server

Am Code muss nichts geändert werden. Port und Image kommen aus einer Datei `.env` neben der Compose-Datei (Vorlage: [.env.example](.env.example)):

```dotenv
DROHNENVERWALTUNG_PORT=8080
```

**Variante A, mit Quellcode:** Das Repository auf den Server klonen und `docker compose up --build -d` ausführen. Für ein Update `git pull` und danach noch einmal `docker compose up --build -d`.

**Variante B, ohne Quellcode:** Bei jedem Merge nach `main` baut GitHub Actions ein fertiges Image für `linux/amd64` und `linux/arm64` (zum Beispiel Raspberry Pi). Es wird als `ghcr.io/antongschwendtner/drohnenverwaltung` veröffentlicht, mit den Tags `latest` und `sha-<commit>`. Auf dem Server genügen [docker-compose.server.yml](docker-compose.server.yml) und optional `.env`:

```bash
docker compose -f docker-compose.server.yml up -d
# Update auf die neueste Version
docker compose -f docker-compose.server.yml pull
docker compose -f docker-compose.server.yml up -d
```

- Die Daten liegen im Volume `drohnenverwaltung-data` und bleiben bei Updates erhalten. Vor einem Update am besten über die Einstellungen ein Backup herunterladen.
- Für eine feste Version statt `latest` in `.env` eintragen: `DROHNENVERWALTUNG_IMAGE=ghcr.io/antongschwendtner/drohnenverwaltung:sha-<commit>`.
- Ist das Paket auf GitHub noch privat, wird es in den Paket-Einstellungen auf „Public“ gestellt, oder man meldet sich auf dem Server mit `docker login ghcr.io` an.
- `GET /api/health` antwortet mit 200, solange App und Datenbank laufen, sonst mit 503. Das eignet sich für Monitoring oder einen Reverse Proxy.
- HTTPS übernimmt ein Reverse Proxy vor dem Container, zum Beispiel Caddy oder nginx.

### Für die Entwicklung, ohne Docker

Voraussetzungen: .NET SDK 10 und Node.js ab 24.15 (getestet mit .NET SDK 10.0.402, Node.js 26.8.2 und npm 11.19.1). Backend und Frontend laufen in zwei Terminals.

**Backend** (läuft auf http://localhost:5067):

```powershell
dotnet run --project backend/DroneInventory.Api --launch-profile http
```

Beim ersten Start entsteht die Datenbank `backend/DroneInventory.Api/droneinventory.db`. Sie kommt nicht ins Repository und ist getrennt von der Docker-Datenbank. Die API-Beschreibung steht unter http://localhost:5067/openapi/v1.json.

**Frontend** (läuft auf http://localhost:4200):

```powershell
cd frontend/drone-inventory-ui
npm install
npm start
```

Das Frontend leitet alle Anfragen an `/api` an das Backend weiter (`proxy.conf.json`), deshalb muss das Backend laufen. Danach http://localhost:4200 öffnen.

### Testdaten

Die Option `--demo-data` füllt eine **leere** Datenbank mit Testdaten und beendet sich danach (REQ-055). Dann zeigt jede Seite etwas:

- verfügbare, ausgeliehene und defekte Drohnen;
- Gruppen mit Mitgliedern und Leiter;
- überfällige, heute fällige und lange Ausleihen;
- Reservierungen für heute und die nächsten Tage;
- eine Historie über mehrere Monate mit fehlendem Zubehör und Schäden;
- je einen Eintrag in beiden Papierkörben.

Alle Daten richten sich nach dem heutigen Tag. Eine Datenbank, die schon Daten enthält, bleibt unverändert. Wer seine Daten behalten will, lädt vorher in den Einstellungen ein Backup herunter und setzt die App dann dort zurück.

```powershell
# ohne Docker: zuerst das laufende Backend beenden
dotnet run --project backend/DroneInventory.Api --launch-profile http -- --demo-data
# mit Docker: der Container darf dabei laufen
docker compose run --rm drohnenverwaltung --demo-data
```

Danach das Backend wie gewohnt starten bzw. die Seite neu laden.

## Ein erster Durchlauf

Die Sprache richtet sich zuerst nach dem Browser. Die Beispiele verwenden die englischen Bezeichnungen.

1. **Drones:** Die Drohne `TELLO-07` mit der Beschreibung `SSID: TELLO-9FA21B, rechter Propellerschutz beschädigt` anlegen. Sie erscheint als `Available`, die Übersicht zählt 1 Drohne, davon 1 verfügbar.
2. **Student groups:** Die Gruppe `Group 3` anlegen.
3. **Loans:** `TELLO-07` mit 4 Akkus und 8 Propellern an `Group 3` ausleihen. Die Ausleihe erscheint unter „Active loans“ mit dem heutigen Datum und „0 days“. Unter „Drones“ steht `TELLO-07` jetzt auf `Loaned`.
4. **Loans:** Dieselbe Drohne noch einmal ausleihen. Das geht nicht, denn das Formular bietet nur verfügbare Drohnen an. Eine zweite Anfrage direkt an die API lehnt das Backend mit „The drone "TELLO-07" is already loaned.“ ab.
5. **Loans:** Bei der Ausleihe auf `Return` klicken. Ein Dialog fragt „Return TELLO-07?“ und nennt `Group 3`. Mit `Cancel` bleibt alles, wie es ist. Nach `Return` verschwindet die Ausleihe aus den aktiven Ausleihen, und `TELLO-07` ist wieder `Available`.
6. **Loan history:** Die Ausleihe steht dort mit 4 Akkus, 8 Propellern sowie Ausleih- und Rückgabedatum. Die Suche `group` findet sie, `xyz` zeigt „No loan matches the search.“

## Testen

```powershell
dotnet test backend/DroneInventory.Api.Tests
```

```powershell
cd frontend/drone-inventory-ui
npm test -- --watch=false
```

Die Backend-Tests prüfen jedes Szenario der Specs über die HTTP-API. Sie starten die API mit einer eigenen Datenbank im Arbeitsspeicher und dem festen Datum 19.08.2026 und verändern die lokale Datenbank nicht. Die Frontend-Tests prüfen die Ansichten gegen ein simuliertes Backend.

Für neue Migrationen wird das Werkzeug `dotnet-ef` gebraucht. Eingerichtet wird es im Ordner `backend`:

```powershell
cd backend
dotnet tool restore
```

## REST-API

| Methode und Pfad | Zweck |
|---|---|
| `GET /api/drones` | Drohnen mit Status |
| `GET /api/drones/{id}` | Eine Drohne mit Status |
| `POST /api/drones` | Drohne anlegen |
| `PUT /api/drones/{id}` | Name und Beschreibung ändern |
| `POST /api/drones/{id}/defect` | Schaden melden (`{ description, studentGroupId }`), nicht bei ausgeliehener Drohne |
| `POST /api/drones/{id}/repair` | Defekte Drohne als repariert markieren |
| `DELETE /api/drones/{id}` | Drohne in den Papierkorb verschieben (nicht wenn ausgeliehen) |
| `GET /api/drones/trash` | Drohnen im Papierkorb mit Löschdatum und Ausleihen |
| `POST /api/drones/{id}/restore` | Drohne aus dem Papierkorb wiederherstellen |
| `DELETE /api/drones/{id}/permanent?history=keep\|delete` | Drohne endgültig löschen, Historie behalten oder mitlöschen |
| `DELETE /api/drones/trash?history=keep\|delete` | Drohnen-Papierkorb leeren |
| `GET /api/defects?droneId=7` oder `?studentGroupId=3` | Schadens-Historie einer Drohne oder Gruppe, neueste zuerst |
| `GET /api/student-groups` | Gruppen |
| `GET /api/student-groups/{id}` | Eine Gruppe |
| `POST /api/student-groups` | Gruppe anlegen |
| `PUT /api/student-groups/{id}` | Namen ändern |
| `DELETE /api/student-groups/{id}` | Gruppe in den Papierkorb verschieben (nicht bei aktiver Ausleihe) |
| `GET /api/student-groups/trash` | Gruppen im Papierkorb mit Löschdatum, Ausleihen und Mitgliedern |
| `POST /api/student-groups/{id}/restore` | Gruppe aus dem Papierkorb wiederherstellen |
| `DELETE /api/student-groups/{id}/permanent?history=keep\|delete` | Gruppe endgültig löschen, Historie behalten oder mitlöschen |
| `DELETE /api/student-groups/trash?history=keep\|delete` | Gruppen-Papierkorb leeren |
| `POST /api/student-groups/{id}/members` | Mitglied hinzufügen |
| `DELETE /api/student-groups/{id}/members/{memberId}` | Mitglied entfernen |
| `PUT /api/student-groups/{id}/leader` | Gruppenleiter bestimmen (`memberId`) oder entfernen (`null`) |
| `POST /api/loans` | Drohne mit Zubehör ausleihen |
| `GET /api/loans?status=Active` | Aktive Ausleihen |
| `GET /api/loans?status=Returned` | Historie, neueste Rückgabe zuerst |
| `GET /api/loans?droneId=7` oder `?studentGroupId=3` | Ausleihen einer Drohne oder Gruppe, aktive zuerst; mit `status` kombinierbar |
| `POST /api/loans/{id}/return` | Ausleihe zurückgeben, optional mit `{ items: [{ type, returnedQuantity }], defect }` |
| `DELETE /api/loans/history` | Alle zurückgegebenen Ausleihen löschen |
| `GET /api/loans/export` | Historie als CSV-Datei (`?culture=de` für deutsche Kopfzeile) |
| `GET /api/reservations` | Reservierungen ab heute, früheste zuerst |
| `POST /api/reservations` | Reservierung anlegen (`droneId`, `studentGroupId`, `date`) |
| `DELETE /api/reservations/{id}` | Reservierung stornieren |
| `GET /api/statistics?from=&to=` | Statistik für einen Zeitraum, ohne Angabe ab dem letzten 1. September |
| `POST /api/admin/reset` | Generalreset: `returnAllDrones`, `deleteAllDrones`, `deleteAllStudentGroups`, `deleteHistory`, `deleteDefectHistory` |
| `GET /api/admin/backup` | Backup der ganzen Datenbank als Datei |
| `POST /api/admin/restore` | Backup-Datei (Formularfeld `file`) einspielen |
| `GET /api/health` | 200, solange App und Datenbank laufen, sonst 503 |

Jede Ausleihe enthält diese berechneten Felder:

| Feld | Bedeutung |
|---|---|
| `daysActive` | Volle Tage seit dem Ausleihdatum, nur bei aktiven Ausleihen, sonst `null` |
| `isLongRunning` | Mehr als 7 Tage, nur ohne geplantes Rückgabedatum |
| `isOverdue` | Aktiv, und das geplante Datum ist vorbei |
| `isDueToday` | Das geplante Datum ist heute |
| `daysOverdue` | Volle Tage seit dem geplanten Datum, sonst `null` |

Das Backend berechnet diese Felder beim Lesen. Beim Anlegen sind `note` (höchstens 500 Zeichen) und `dueDate` (nicht vor heute) optional. Nach der Rückgabe zeigen `missingBatteries` und `missingPropellers` die Fehlteile. Drohnen haben den Status `Available`, `Loaned` oder `Defective`. Bei einem offenen Schaden kommen `defectNote` und `defectGroupName` dazu.

Ablehnungen kommen als ProblemDetails mit lesbarer Meldung:

| Status | Wann |
|---|---|
| 400 | Ungültige Eingabe, zum Beispiel ein Schaden ohne Gruppe oder ein endgültiges Löschen ohne `history` |
| 404 | Unbekannte Drohne, Gruppe oder Ausleihe |
| 409 | Konflikt mit dem aktuellen Zustand (siehe unten) |

Einen 409 gibt es in diesen Fällen:
- Der Name ist schon vergeben, auch wenn der Eintrag mit diesem Namen im Papierkorb liegt.
- Die Drohne ist bereits ausgeliehen.
- Die Ausleihe ist bereits zurückgegeben.
- Eine ausgeliehene Drohne oder eine Gruppe mit aktiver Ausleihe soll gelöscht werden.
- Eine Drohne oder Gruppe im Papierkorb soll geändert werden.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Anforderungen mit Szenarien und Entscheidungen |
| [docs/domain-model.md](docs/domain-model.md) | Begriffe und Datenmodell |
| [openspec/specs](openspec/specs) | Geltende Specs: `drone`, `student-group`, `loan`, `reservation`, `lending-statistics`, `today`, `settings`, `deployment`, `interface` |
| [openspec/changes](openspec/changes) | Archivierte Changes mit Proposal, Specs, Design und Tasks |
| [AGENTS.md](AGENTS.md) | Regeln für die Arbeit im Projekt |

## Arbeitsweise

Das Projekt wird spezifikationsgetrieben mit [OpenSpec](https://github.com/Fission-AI/OpenSpec) und KI-gestützt mit Claude Code entwickelt. Jede Änderung lässt sich zurückverfolgen:

```text
Anforderung -> Spec -> Branch -> Pull Request -> Code und Tests
```

- Eine Verhaltensänderung beginnt immer in der Spec.
- Jede Änderung kommt über einen eigenen Branch und einen Pull Request nach `main`.
- Jeder Pull Request wird vor dem Merge gegen die Spec geprüft. Dieses Review macht eine KI, es steht als gekennzeichneter Kommentar im Pull Request.
- Die Backend-Tests decken jedes Szenario der Specs ab.
