# Maßnahmenplan aus dem Audit vom 10.12.2026

Drei Prüfer (Sicherheit, Performance, Bedienbarkeit) haben die App untersucht und ihre Einstufungen gegenseitig angefochten. Das Audit selbst hat am Code nichts geändert; die Punkte 1 bis 13 wurden danach umgesetzt. Die Tabellen beschreiben den Stand davor.

Für diese Demo mit Beispieldaten liegen die größten Probleme bei der Bedienbarkeit: falsche Beträge, ein unbrauchbares Diagramm und Knöpfe ohne Wirkung. Sicherheit und Tempo sind unkritisch. Bei echtem Betrieb sähe das anders aus, vor allem weil es keine Anmeldung gibt.

Aufwand: S = klein, M = mittel. Die Kürzel in Klammern verweisen auf den jeweiligen Prüfbericht (UX, SEC, PERF).

## 1. Zuerst

| Nr. | Problem | Maßnahme | Einstufung | Aufwand |
|---|---|---|---|---|
| 1 | Auf Japanisch steht in Orders, Inventory, Teilen von Finance und im Produktfenster der Dollarbetrag mit ¥ davor, also 150-fach zu klein. Zahlenformate sind auch sonst gemischt. (UX-1, UX-14) | Eine gemeinsame Formatierfunktion für alle Beträge | Hoch | M |
| 2 | Das Diagramm "Monthly Cost Flow" rechnet mit einem festen Maximum von 25000. Alle Monate sehen gleich aus. (UX-2) | Maximum aus den Daten berechnen | Hoch | S |
| 3 | "Create PO" und "Add Task" tun nichts, der Server kennt beide Adressen nicht. (UX-3, UX-4) | "Create PO" ausblenden, Aufgaben nur im Browser speichern | Hoch | S bis M |
| 4 | Reports ignoriert alle vier Filter, Finance drei davon. Vier Kennzahlen auf Overview sind fest eingetragen. (UX-5) | Filter dort ausblenden, wo sie nicht wirken; feste Zahlen berechnen oder als Beispiel kennzeichnen | Hoch | M |
| 5 | Der GitHub-MCP-Server wird ohne feste Version nachgeladen, bekommt das GitHub-Token und wird laut npm nicht mehr gepflegt. (SEC-4) | Offiziellen GitHub-Server mit fester Version nutzen, doppelte Konfigurationsdatei löschen | Mittel | S |
| 6 | Der Befehl `reset-branch` verwirft Änderungen, löscht Dateien und schließt PRs ohne Rückfrage. (SEC-5) | Erst anzeigen, was verloren geht, dann bestätigen lassen | Mittel | S |

## 2. Danach

| Nr. | Problem | Maßnahme | Einstufung | Aufwand |
|---|---|---|---|---|
| 7 | Tabellenzeilen, Diagrammbalken, Sprachwahl und Profilmenü sind mit der Tastatur nicht bedienbar. (UX-6) | Echte Buttons, `@click` statt `@mousedown` | Mittel (strittig) | S bis M |
| 8 | Fenster und Handy-Menü schließen nicht mit Escape, der Fokus bleibt dahinter. (UX-7) | Gemeinsame Dialog-Komponente | Mittel | M |
| 9 | Seiten laufen auf schmalen Bildschirmen seitlich über. (UX-8) | Raster und Tabellen anpassen | Mittel | S bis M |
| 10 | Fehlermeldungen verschwinden nie, es gibt kein "Erneut versuchen". Beim Filtern wird die ganze Seite neu aufgebaut. (UX-9, PERF-9) | Fehler vor jedem Laden zurücksetzen, Ladeanzeige nur beim ersten Mal | Mittel | S |
| 11 | Leere Ergebnisse haben keinen Hinweis oder eine falsche Meldung. (UX-10) | Leerzustände ergänzen | Mittel | S |
| 12 | "Spending by Category" ergibt 123,6 %, die Beträge passen nicht zu "Total Costs". (UX-11) | Berechnung korrigieren | Mittel | S |
| 13 | Der Server ist an alle Netzwerkadressen gebunden und erlaubt Anfragen von jeder Webseite. (SEC-2, SEC-3) | `host="127.0.0.1"`; nur `localhost:3000` und `127.0.0.1:3000` zulassen | Niedrig | S |

Falls "Create PO" oder "Add Task" später doch Server-Adressen bekommen: Das wären die ersten schreibenden Zugriffe. Dann muss Nr. 13 vorher erledigt sein und die Eingaben brauchen Grenzen (`quantity` größer 0, `unit_cost` ab 0, maximale Textlänge).

## 3. Bei Gelegenheit

- Finance lädt 110 KB Bestellungen für Werte, die `/api/reports/monthly-trends` mit 1 KB liefert (PERF-2, S). Das ist die lohnendste Performance-Maßnahme.
- Fehlende Übersetzungen und Einheiten, Labels für Filter und Schließen-Knöpfe (UX-12, UX-13, UX-15).
- Datumsformatierung, Kompression, Suche im Inventar, Abbruch alter Anfragen, Konsolenausgaben in Reports (PERF-3, 4, 6, 8, 10).
- Protokoll-Hook entschärfen oder löschen, `uv.lock` einchecken (SEC-7, SEC-8).

## Bewusst nicht tun, solange es eine Demo bleibt

- Anmeldung einbauen (SEC-1). Im echten Betrieb wäre das der erste, kritische Punkt.
- Seitenweises Laden und Zwischenspeicher (PERF-1, PERF-5). Der Server antwortet in rund 2 ms.
- Prüfung der Filterwerte und Verkleinern des Programmpakets (SEC-6, PERF-11).

## Wo sich die Prüfer nicht einig waren

- Yen-Beträge (Nr. 1): Der UX-Prüfer sagt "kritisch", die anderen beiden "hoch". Gewählt ist "hoch", weil es nur die japanische Ansicht mit Beispieldaten betrifft. Der Punkt steht trotzdem an erster Stelle.
- Tastaturbedienung (Nr. 7): Der UX-Prüfer sagt "hoch", die anderen beiden "mittel". Gewählt ist "mittel", weil alles mit der Maus erreichbar ist. Soll die App barrierefrei sein, gehört der Punkt nach oben.

## Grenzen der Prüfung

- Das Überschreiben neuer durch alte Antworten (PERF-8) und die Wirkung bei 100-facher Datenmenge im Browser sind nur abgeleitet.
- Ob ein zweites Gerät im Netz den Server erreicht, wurde nicht getestet.
- Die Browserprüfung lief mit `agent-browser`, weil Playwright nicht verfügbar war.
