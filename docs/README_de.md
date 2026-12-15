<p align="center">
  <img src="logo.png" alt="HA Percyta Logo" width="200">
</p>

<h1 align="center">HA Percyta</h1>

<p align="center">Home Assistant Permissions, Privacy &amp; Data Center</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-custom-orange.svg" alt="HACS"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/releases"><img src="https://img.shields.io/badge/version-1.3.0-blue.svg" alt="Version"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/actions/workflows/validate.yml"><img src="https://github.com/jayjojayson/HA_Percyta/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/releases"><img src="https://img.shields.io/github/downloads/jayjojayson/HA_Percyta/total.svg" alt="Downloads"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/blob/main/LICENSE"><img src="https://img.shields.io/github/license/jayjojayson/HA_Percyta.svg" alt="License"></a>
  <a href="README_de.md"><img src="https://img.shields.io/badge/Sprache-Deutsch-red.svg" alt="Deutsch"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/language-English-blue.svg" alt="English"></a>
</p>

<p align="center"><a href="https://jayjojayson.github.io/HA_Percyta/de.html"><b>📖 Dokumentation</b></a> – alles zu HA Percyta mit Screenshots (Deutsch &amp; Englisch)</p>

**Integration für Home Assistant** – scannt **lokal** alle Integrationen, Apps,
Custom-Cards, Blueprints, Benutzer, Tokens sowie gespeicherte API-Keys/Secrets und
bewertet die System-Zugriffe (GPS, Kamera, Root/Supervisor …). Seit **v1.1.x** werden
zusätzlich **Speicherplatz, CPU- und RAM-Auslastung** erfasst. Seit **v1.2.2** ist Percyta auch ein
**Wartungs-Werkzeug**: Pflege-Center, Automations-Befunde und Datenbank-Werkzeuge machen es möglich, das
komplette Home-Assistant-System in einem Panel zu sichten, aufzuräumen und zu pflegen.

> Läuft vollständig **innerhalb** von Home Assistant und liest alle Daten direkt über
> das interne `hass`-Objekt. **Es wird kein Token und keine URL benötigt.**
> Scans **lesen** ausschließlich. Verändert wird nur etwas über die **Aktions-Buttons** aus v1.2.2
> (Datenbank-Werkzeuge, verwaiste Entitäten entfernen, Tokens widerrufen, Automationen ein/aus) –
> und nur, wenn du sie selbst startest, mit Bestätigung und (wo nötig) Sicherung vorher.

## Demo-Video (30 s)

<p align="center">
  <img src="percyta_demo.gif" alt="HA Percyta Demo" width="100%">
  <br><sub>Demo (in voller Qualität: <a href="percyta_demo.mp4">docs/percyta_demo.mp4</a>) – Pflegebedarf mit „Warum?“, Pflege-Center, kompakte Box-Liste, Automations-Befunde, Datenbank aufräumen mit Live-Fortschritt, Log-Fehler mit Diagnose, abgesicherte Secrets</sub>
</p>

## Screenshots

<p align="center">
  <img src="example.png" alt="Übersicht: Kennzahlen, Risiko &amp; Datenschutz, Vorschau des Pflege-Centers und alle Bereiche – in ihrer Statusfarbe" width="100%">
  <br><sub>Übersicht: Kennzahlen, Risiko &amp; Datenschutz, Vorschau des Pflege-Centers und alle Bereiche – in ihrer Statusfarbe</sub>
  <br><br>
  <img src="example2.png" alt="Pflege-Center: Pflegebedarf mit Verlauf, Fortschritt und einer Kachel pro Thema in ihrer Statusfarbe" width="100%">
  <br><sub>Pflege-Center: Pflegebedarf mit Verlauf, Fortschritt und einer Kachel pro Thema in ihrer Statusfarbe</sub>
  <br><br>
  <img src="example3.png" alt="Befund im Detail: Diagnose, Lösung Schritt für Schritt und direkte Links zum Beheben" width="100%">
  <br><sub>Befund im Detail: Diagnose, Lösung Schritt für Schritt und direkte Links zum Beheben</sub>
  <br><br>
  <img src="example4.png" alt="Reports: Befunde nach Kategorie, Filter nach Status und Schweregrad" width="100%">
  <br><sub>Reports: Befunde nach Kategorie, Filter nach Status und Schweregrad</sub>
</p>

## Features

- **🧭 Reports** – macht aus dem Scan eine To-do-Liste: Jeder Befund kommt mit
  **Beobachtung, möglicher Ursache, Auswirkung und Schritt-für-Schritt-Anleitung** sowie einem
  Button, der an die passende Stelle in Home Assistant springt. Ein Klick auf einen Befund öffnet
  die **Detailansicht** (Diagnose, betroffene Objekte, technische Daten, voriger/nächster Befund).
  Befunde mit gemeinsamer Ursache werden zusammengefasst (z. B. eine nicht laufende Integration statt
  dutzender einzelner nicht verfügbarer Entitäten) und nach Schwere sortiert. Abgedeckt:
  - **Sicherheit & Datenschutz** – ungenutzte Langzeit-Tokens, Integrationen mit hohem Risiko, Apps
    mit weitreichenden Rechten, Backup fehlt/veraltet. Gespeicherte Zugangsdaten von Integrationen sind **kein** Befund
    (seit 1.2.5) – Integrationen brauchen sie; einsehen kannst du sie weiter in der Box *API-Keys, Tokens & Secrets* der
    Übersicht.
  - **🤖 Automationen & Skripte** (neu in 1.2.2) – beantwortet *„Welche Automationen laufen nicht – und warum?“*:
    - **Konfiguration ungültig** – Home Assistant hat sie beim Laden abgelehnt (inkl. genauer
      Fehlermeldung, z. B. fehlendes Blueprint oder falsch geschriebener Auslöser); sie ist „nicht
      verfügbar“ und läuft nie.
    - **Fehler beim Ausführen** – der letzte Lauf ist mit einem Fehler abgebrochen (aus den gespeicherten
      Ablaufverfolgungen: Meldung, fehlerhafter Schritt, Zeitpunkt; Link direkt zum Trace).
    - **Ausführung übersprungen** – ausgelöst, während sie noch lief (Modus `single`/max erreicht),
      Auslöser gingen verloren.
    - **Problematische Verweise** – je Automation/Skript: Entitäten, die **nicht existieren**,
      **deaktiviert**, **verwaist** oder **nicht verfügbar** sind, gelöschte **Geräte** und **Bereiche**,
      **unbekannte Aktionen** (z. B. gelöschtes Skript, deinstallierte Integration) sowie Entitäten in
      **Templates** (`states('…')`, `is_state(…)`, `states.domain.objekt` …) – jeweils mit Teil
      (Auslöser, Bedingung, Aktion) und genauer Fundstelle. Fehlende Entitäten verlinken auf den
      passenden Befund *Defekte Referenz*. Außerdem: eine Bedingung **„Ausgelöst durch“ (Trigger-ID)** mit
      einer ID, die kein Auslöser der Automation hat – dieser Zweig läuft nie.
    - **Ausgeschaltet** – Automationen, die aus sind und deshalb nie laufen.
    - **Seit über 90 Tagen nicht ausgelöst** – jetzt mit dem Grund aus den Traces, wenn der Auslöser
      zwar feuerte, die Bedingungen ihn aber blockiert haben. Zeigen die Traces in dieser Zeit fehlerhafte Läufe, wurde
      die Automation ausgelöst – dann steht nur *Fehler beim Ausführen* da.
  - **Defekte Verweise** – Automationen/Skripte, die auf nicht existierende Entitäten zeigen
    (mit genauer Fundstelle in der Konfiguration), Integrationen, die nicht laufen.
  - **Ungenutzt & verwaist** – nicht verfügbare Entitäten je Integration, verwaiste Entitäten
    (noch registriert, nicht mehr bereitgestellt).
  - **Speicher & Wartung** – Speicher fast voll, Datenbank-Hotspots, **Datenleichen in der Datenbank**
    (Verlauf/Statistik von Entitäten, die es nicht mehr gibt), verfügbare Updates.
  - **🧩 Konfiguration** (neu in 1.2.3) – **Dashboards**, deren Karten auf Entitäten oder Bereiche zeigen, die es
    nicht mehr gibt (mit Ansicht › Karte), **Dashboard-Ressourcen**, die doppelt eingetragen sind (z. B. eine alte
    `?v=`-Version einer Custom Card) oder deren lokale Datei fehlt, das **Energie-Dashboard** mit Sensoren, die es
    nicht mehr gibt, **Bereiche**, deren Temperatur-/Feuchte-Sensor fehlt, **leere Bereiche** und **Etagen**,
    **ungenutzte Labels** (Labels, die HA Percyta ignoriert, gelten als genutzt) und **ungenutzte Blueprints**. Leere
    Bereiche/Etagen und ungenutzte Labels/Blueprints lassen sich direkt am Befund löschen (*🗑️ Löschen …*, wirkt wie
    „Löschen“ in HA, vorher erneut geprüft, HA-Backup vorausgewählt). Das Pflege-Center zeigt dazu die Kachel
    *Konfiguration & Dashboards* – sie zählt **nicht** zum Pflegebedarf. Die Idee zu diesen Prüfungen stammt aus dem
    Community-Projekt [Spook](https://github.com/frenck/spook); HA Percyta setzt sie eigenständig um (kein Code
    übernommen).
  - **Verwalten:** als *erlaubt* markieren, *zurückstellen* (7/30/90 Tage), *ausblenden* oder
    *wieder öffnen* – für einzelne Befunde oder eine ganze Auswahl, optional mit Notiz. Der Status
    wird **nur in HA Percyta** gespeichert; in Home Assistant wird nichts verändert. Ein aufklappbarer Hinweis
    *„Was bedeuten Offen, Erlaubt, Zurückgestellt und Ausgeblendet?“* in der Box erklärt jeden Status: **Offen** = neu oder
    weiter bestehend; **Erlaubt** = geprüft und bewusst akzeptiert, zählt nicht mehr als offen, wird aber bei jedem Scan
    weiter geprüft; **Zurückgestellt** = für 7/30/90 Tage beiseitegelegt, danach wieder offen, falls das Problem noch
    besteht; **Ausgeblendet** = ausgeblendet, bis du ihn wieder öffnest. Ist ein Problem wirklich behoben, verlässt der
    Befund beim nächsten Scan jeden Status und steht unter *Zuletzt behoben*.
  - **Betroffene Objekte** in den Befund-Details: Die **ID ist anklickbar** – Entitäten öffnen ihren
    Detail-Dialog in Home Assistant (Einstellungen, Verlauf), Geräte und Bereiche ihre HA-Seite; ein
    **Kopier-Button** kopiert die ID. *In Home Assistant öffnen* und die ID-Links sind echte Links – Strg/Cmd-Klick
    öffnet sie in einem neuen Tab. Seit 1.2.4 öffnet ein Klick oder Rechtsklick auf ein Ziel in Home Assistant ein
    kleines **Link-Menü**: hier öffnen (verlässt das Panel), in neuem Tab öffnen, kopieren und passende weitere Ziele
    (z. B. *Entität öffnen* als Dialog, Geräteliste, Integration, Ablaufverfolgung, Logbuch). Seit 1.2.6 öffnet ein
    Rechtsklick auf eine Zeile unter **Installierte Integrationen** oder **Apps** dasselbe Menü für diese Integration
    bzw. App (öffnen, neuer Tab, Link kopieren, Geräte/Entitäten bzw. Protokoll der App).
  - **Zuletzt behoben (letzte 30 Tage)** – jeder Eintrag ist **anklickbar** (neu in 1.2.2): Er zeigt,
    was das Problem war, die betroffenen Objekte *wie sie damals waren* inkl. Spalte **„Jetzt“** mit dem
    aktuellen Zustand, die technischen Daten und einen **Verlauf** (erstmals beobachtet → welche Objekte
    im Lauf der Zeit hinzukamen oder behoben wurden → behoben) sowie die Dauer. Offene Befunde haben
    denselben Reiter **Verlauf**; seit 1.2.4 endet die Diagnose mit **Direkt zur Lösung** (Buttons zur
    Ablaufverfolgung, Entität, Gerät, Integration …), die Liste *Zuletzt behoben* hat Seiten zu 10 und *Verlauf leeren*,
    und der Reiter Verlauf beginnt mit *Erstmals beobachtet* und *Zuletzt
    beobachtet*. Die Box *Auf einen Blick* eines offenen Befunds zeigt *Zuletzt beobachtet*: bei
    Automations-Läufen das letzte Auftreten, sonst den letzten Scan, der ihn noch gefunden hat.

- **🧽 Pflege-Center** – die Wartungs-Ansicht deines Systems: ein **Pflegebedarf** in Prozent (0 % = alles
  in Ordnung) im Verhältnis zur Größe deiner Installation mit Aufschlüsselung per *„Warum?“*, eine Kachel
  pro Thema (Datenleichen, verwaiste Entitäten und Geräte, nicht verfügbare Entitäten, Integrationen mit
  Fehler, Automations-Probleme, Befunde, Tokens, Reparaturen, Log-Fehler, Updates, letztes HA-Backup und letzte
  Percyta-Sicherung mit Größe, Datenbank, Konfigurationsprüfung) und direkte Aktionen. Jede Kachel ist in der Farbe ihres
  Zustands eingefärbt (grün = alles sauber, orange = offene Aufgaben, blau = Hinweis/prüfen). Siehe [Pflege-Center](#-pflege-center-v122).
- **❗ Wichtige Fehler** – Fehler und kritische Meldungen aus dem HA-System-Log; jeder Eintrag ist
  anklickbar und zeigt die betroffene Integration, eine mögliche Ursache und Lösungsvorschläge. Siehe
  [Wichtige Fehler mit Diagnose](#-wichtige-fehler-mit-diagnose-v122).
- **Integrationen** – alle Config-Entries mit Zustand, Quelle, Custom-Flag, IoT-Klasse,
  Abhängigkeiten, Entitäten- und Geräte-Anzahl. Ein Klick auf die Entitäten-/Geräte-Zahl
  führt direkt zur passenden gefilterten Ansicht in Home Assistant.
- **API-Keys & Secrets** – erkennt in den Integrationsdaten hinterlegte Keys/Tokens/
  Passwörter (die Zugangsdaten, die Integrationen bei der Einrichtung speichern, inkl.
  verschachtelter OAuth-Tokens – nicht die `secrets.yaml`). **Abgesichert in 1.2.2:**
  - Werte werden **immer serverseitig maskiert** (feste Länge, höchstens die letzten 2–4 Zeichen) –
    Klartext gelangt nie in Scan-Daten, Markdown-Report, Sensoren/Attribute, Recorder oder HTML-Export.
  - **Anzeigen** / **Kopieren** holen einen einzelnen Wert auf Klick über einen WebSocket-Befehl nur
    für Admins; lesbar sind ausschließlich als Secret erkannte Felder (keine beliebige Konfiguration).
    Max. 10 Abrufe je Minute und Benutzer; jeder Abruf wird **protokolliert** (wer, wann, welches Feld –
    nie der Wert) und ist in der Box unter *„Protokoll: Abrufe von Secrets“* sowie im HA-Log sichtbar.
  - Ein angezeigter Wert **verschwindet nach 20 Sekunden**, beim Anzeigen eines anderen Werts, beim
    Neuaufbau oder Verlassen des Panels und wenn der Browser-Tab in den Hintergrund geht. *Kopieren*
    legt den Wert in die Zwischenablage, ohne ihn anzuzeigen.
  - Das Panel fügt Daten nie als HTML ein (keine `innerHTML`-Sinks, nur Text) und Links aus den
    Scan-Daten werden nur geöffnet, wenn sie interne HA-Pfade oder `http(s)` sind – `javascript:` u. Ä.
    werden ignoriert. Die Klartext-Anzeige lässt sich in den Optionen **komplett abschalten**.
- **Apps** – über die Supervisor-API: welche Apps haben `full_access`,
  `privileged`, Host-Netzwerk, Docker-API, GPIO/USB, Supervisor-Rolle usw. – inkl.
  Laufzeit-Ressourcen (CPU/RAM je App).
- **System-Zugriff-Analyse** – braucht eine Integration/App GPS, Kamera, Netzwerk,
  Datenbank oder gar Root-/Systemrechte?
- **💾 Speicher & System** – Gesamtspeicher (belegt/frei), RAM- und Swap-Nutzung,
  CPU-Auslastung + Load Average, **Systemspeicher nach Kategorie** (System, Apps,
  Medien, Backups … via Supervisor, inkl. Summe aller Custom Cards) sowie eine Aufschlüsselung der größten
  Speicher-Verbraucher unter `/config` (Recorder-Datenbank, Backups, Custom Components,
  Medien, www …) inkl. Speicherbedarf je Custom-Integration.
- **🗄️ Datenbank (Recorder)** – welche Entitäten die Datenbank am stärksten füllen (Zeilen je
  Entität und je Statistik, Top 30, Klick öffnet den Verlauf; Auswertung höchstens 1× pro Stunde).
  - **🛠️ Datenbank bearbeiten** (neu in 1.2.2) – siehe [Datenbank-Werkzeuge](#datenbank-werkzeuge).
  - **🧟 Datenleichen** – Entitäts-IDs mit Verlauf/Statistik in der Datenbank, die es in Home
    Assistant nicht mehr gibt, mit Zeilenzahl; auswählen und gesammelt löschen. Seit 1.2.8 markiert **✓** einen Eintrag
    als *gewollt* – z. B. Entitäten, die ihre Integration bei Nichtverfügbarkeit löscht und später wieder
    anlegt (Labels gehen dort nicht, weil es die Entität gerade nicht gibt). Gewollte Einträge zählen nicht mehr mit
    (Befund, Pflege-Center, Pflegebedarf). Das Fenster *Daten aus der Datenbank löschen* hat dasselbe **✓** (Spalte
    *Gewollt*). *Gewollte anzeigen* listet sie, **↺** hebt die Markierung auf.
- **Custom Cards** – alle Lovelace-Ressourcen (Custom-Card-URLs) inkl. Speichergröße
  (über den Dateipfad ermittelt; bei HACS-Karten die Ordnergröße).
- **Blueprints** – alle registrierten Automation-/Script-Blueprints inkl. Dateigröße.
- **Benutzer & Tokens** – Owner/Admin, Gruppen, Long-Lived-Tokens inkl. letzter Nutzung.
- **Risikobewertung** – automatische Einstufung 🟢 Low / 🟡 Medium / 🔴 High, inkl.
  ausklappbarer Erklär-Card („Warum?“), die die aktuelle Verteilung datenbasiert begründet.
  Die Einstufung lässt sich pro Integration **manuell überschreiben** (Auswahl „Anpassen“
  in der Integrationen-Tabelle, z. B. wenn ein Wetterdienst nur wegen einer Kamera-Entität
  fälschlich als High gilt). Die Änderung ist sofort sichtbar (Tabelle und Zähler); davon abhängige Befunde
  folgen mit einem Scan im Hintergrund.
- **Sensoren & Button** – Kennzahlen als Sensoren (inkl. CPU-, RAM- und
  Speicher-Auslastung), manueller Scan per Button.
- **Report-Panel** – Boxen als kompakte Liste in Gruppen, umschaltbar zwischen voller Bildschirmbreite
  und schmaler Ansicht, sortierbare Tabellen, globale Suche über alle
  Tabellen (inkl. der Box *Reports*; die *Reports*-Box im Pflege-Center bleibt davon unberührt) sowie Umschalter für Einzel-/Akkordeon-Modus und „Alle ein-/ausklappen“.
  Oberfläche **mehrsprachig (DE/EN)** – folgt automatisch der HA-Sprache.
- **Neu seit letztem Scan** – neue Integrationen/Apps/Custom-Cards/Blueprints/Benutzer
  werden markiert (Badge/„NEU“). Sensor **„Neue Funde“** und Event
  `ha_percyta_new_findings` ermöglichen Automationen.
- **Auto-Scan** – optional in konfigurierbarem Intervall.
- **Schneller Start** – HA Percyta bremst den Start von Home Assistant nicht aus: Beim Einrichten werden nur Sensoren,
  Dienste und das Panel angemeldet, gespeicherte Daten laden im Hintergrund. Der erste Scan läuft, sobald du HA Percyta
  in der Seitenleiste öffnest – spätestens rund 60 Sekunden nach dem Start von Home Assistant (beim Neuladen der Integration sofort).
- **Markdown-Report** – optionaler Datei-Export je Scan.

## Installation

### HACS (empfohlen)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jayjojayson&repository=HA_Percyta&category=integration)

Oder `https://github.com/jayjojayson/HA_Percyta` in HACS manuell als benutzerdefiniertes Repository (Kategorie *Integration*) hinzufügen, **HA Percyta** installieren und Home Assistant neu starten.

### Manuell

1. Ordner `custom_components/ha_percyta` nach `/config/custom_components/` kopieren:
   ```bash
   cp -r custom_components/ha_percyta /config/custom_components/
   ```
2. Home Assistant **neu starten**.
3. **Einstellungen → Geräte & Dienste → + Integration hinzufügen → HA Percyta**.
4. Optionen wählen (alle mit sinnvollen Vorgaben) und speichern.

> **Hinweis:** HA Percyta benötigt keine zusätzlichen Python-Pakete. Für exakte CPU-/RAM-
> Werte wird `psutil` genutzt, falls es bereits im HA-System vorhanden ist – andernfalls
> greift ein integrierter Fallback (`/proc`, `shutil`).

## Optionen

| Option | Bedeutung | Standard |
|---|---|---|
| Apps einbeziehen | Apps via Supervisor scannen (nur bei HA OS/Supervised) | ✅ |
| API-Keys erkennen | Secrets in Integrationsdaten aufspüren | ✅ |
| Fehler aus System-Log | Wichtige Fehler (keine Warnungen) aufnehmen | ✅ |
| Speicher, CPU & RAM analysieren | System-/Speicher-Auslastung erfassen | ✅ |
| Klartext-Anzeige von Secrets erlauben | Admins dürfen im Panel einzelne Secrets anzeigen/kopieren (protokolliert). Überall sonst sind Werte immer maskiert. | ✅ |
| Labels, deren Objekte nicht bewertet werden | Home-Assistant-Labels (z. B. *Saisonal*); Entitäten, Geräte, Bereiche, Automationen und Skripte mit einem davon erzeugen keine Befunde | – |
| Report schreiben | Markdown-Report je Scan speichern (die letzten 20 bleiben erhalten) | ✅ |
| Ausgabeverzeichnis | Ziel der Report-Dateien | `custom_components/ha_percyta/output` |
| Auto-Scan | Regelmäßig automatisch scannen | ❌ |
| Intervall | Sekunden zwischen Auto-Scans (min. 300) | 3600 |

Die Optionen lassen sich jederzeit über **Konfigurieren** an der Integration ändern.

## Verwendung

- **Report direkt in HA:** In der Seitenleiste erscheint der Eintrag **„HA Percyta“** –
  dort wird der Bericht in einer modernen Ansicht über die **volle Bildschirmbreite** mit
  Stat-Karten, Risiko-Verteilung und einklappbaren Abschnitten angezeigt (keine MD-Datei
  nötig). Die Boxen stehen als **kompakte Liste in zwei Gruppen** – *Sicherheit & Datenschutz*
  und *System & Details*: je Zeile ein Home-Assistant-Icon, der Titel, eine Kernaussage (z. B.
  „182 installiert · 14 eigene“) und rechts ein farbiger Status. Ein Klick klappt den Inhalt
  direkt darunter auf.
  - **Ansicht-Umschalter:** *Einzeln* (mehrere Boxen offen), *Akkordeon* (Öffnen schließt
    die vorherige Box), *Breit/Schmal* (volle Breite ↔ zentrierte schmale Ansicht) und
    *Alle ein-/ausklappen*. Die Auswahl wird gemerkt.
  - **Globale Suche:** Das Suchfeld filtert über alle Tabellen; Boxen mit Treffern öffnen
    sich automatisch, leere werden ausgeblendet.
  - **Sortierbare Tabellen:** Klick auf einen Spaltenkopf sortiert auf-/absteigend.
  - Buttons für *Neu scannen* und **Download als MD/HTML** sowie ein Button rechts im
    Header zum Ein-/Ausblenden der HA-Seitenleiste sind eingebaut.
  - **Feste Kopfzeile & Schnell-Navigation** (neu in 1.2.4): Die Kopfzeile bleibt beim Scrollen sichtbar; zwei
    Icon-Buttons neben dem Menü wechseln zwischen *Übersicht* und *Pflege-Center*.
  - **Scan-Fortschritt** (neu in 1.2.4): Während ein Scan läuft, zeigt ein Ring neben *Neu scannen*
    den aktuellen Schritt, den Prozentwert und die ungefähre Restzeit. Die Schätzung beruht auf der
    Dauer der Schritte beim vorigen Scan (erster Scan nach einem Neustart: Schritt x von y). Ein Scan,
    der anderswo gestartet wurde (automatischer Scan, Button-Entität), endet mit *Neuen Stand anzeigen*.
  - **Automatischer Scan beim Öffnen:** Beim Aufruf des Panels über die Seitenleiste wird
    automatisch ein frischer Scan ausgeführt; danach greift man bei Bedarf manuell über
    *Neu scannen* ein.
- **🧭 Reports:** die dritte Box des Reports (nach *Speicher & System* und *Bestand & Zustand*). Die Kategorie-Kacheln filtern die Liste, die Reiter
  wechseln zwischen *Offen / Erlaubt / Zurückgestellt / Ausgeblendet*. Befunde ankreuzen (oder
  *Alles auswählen*) und mit den Sammel-Buttons bearbeiten. **Suche** (neu in 1.2.4): Das
  Suchfeld durchsucht auch die betroffenen Objekte und technischen Daten jedes Befunds – z. B. eine
  Entitäts-ID eingeben und alle Befunde sehen, die auf sie verweisen; ein Treffer in den betroffenen Objekten steht
  in der Zeile und ist in der Detailansicht hervorgehoben. Ein Klick auf einen
  Befund öffnet die Detailansicht; *Esc* oder der Zurück-Button bringt dich genau an die Stelle zurück,
  an der du warst (offene Boxen, Scroll-Position).
  **Grenzen und Annahmen:** Verweise werden für Automationen und Skripte geprüft
  (Entity-IDs unter `entity_id`, Blueprint-Eingaben, `device_id`, `area_id`, Aktionen und gängige
  Template-Funktionen) – nicht für Szenen. Teile, die mit `enabled: false` abgeschaltet sind, werden nicht geprüft und
  Platzhalter wie `this.entity_id` (z. B. aus der Karte auto-entities) zählen nicht als Entität. Fehler und übersprungene
  Läufe stammen aus den Ablaufverfolgungen, die Home Assistant je Automation/Skript vorhält (standardmäßig die letzten
  5 Läufe). Fehlerhafte Läufe von vor einer Änderung bleiben gespeichert, bis neue Läufe sie ersetzen – wurde die
  Automation seitdem geändert, ist der Befund bis zum nächsten Lauf nur *niedrig*.
  Schwellen: 90 Tage ohne Auslösung, Token nie genutzt (14 Tage Schonfrist), Backup älter als 7 Tage,
  Speicher ≥ 85 %, eine Datenbank-Entität mit ≥ 10 % aller Zustandszeilen (mind. 50.000). Befunde
  erscheinen nur, wenn ihre Datenquelle im Scan lesbar war; die Verweis-Prüfung entfällt, solange
  Home Assistant noch startet.
- **Gewollte Zustände & große Installationen** – HA Percyta nutzt nur Home-Assistant-eigene Mechanismen,
  keine werkzeugeigenen Ausnahmelisten:
  - **Deaktivierte** Integrationseinträge, Geräte und Entitäten werden nie bewertet. Ein Gerät, das absichtlich aus
    ist oder in der Schublade liegt: Integrationseintrag in HA deaktivieren.
  - **Labels:** Die Reports-Box erklärt es Schritt für Schritt unter **„🏷️ Gewollte Ausnahmen mit Labels“**: Label in
    HA anlegen (z. B. *Saisonal*), an Gerät, Entität, Bereich, Automation oder Skript vergeben, dort ankreuzen und
    **„Speichern & neu scannen“** wählen (dieselbe Einstellung wie *„Labels, deren Objekte nicht bewertet werden“* in
    den Optionen und die Box **Labels** unter *Prüfungen & Ausnahmen*). Entitäten, Geräte, Bereiche, Automationen und Skripte mit so einem Label erzeugen keine Befunde (ein
    Label am Gerät oder Bereich genügt). Die Reports-Box nennt, wie viele Objekte nicht bewertet wurden. Der
    Label-Filter listet alle HA-Labels mit der Zahl ihrer Befunde.
  - **Schutz-Automationen** (Auslöser an einem Wasser-, Rauch-, Gas-, CO-, Sicherheits-, Problem-, Sabotage-,
    Hitze- oder Kälte-Sensor oder einer Alarmanlage) gelten nicht als *seit 90+ Tagen nicht ausgelöst* – sie
    sollen möglichst nie auslösen.
  - **Einstufung:** Nicht verfügbare Entitäten sind immer *niedrig*; eine Integration, die HA selbst weiter
    versucht (`setup_retry`, meist Gerät offline), ist *mittel* statt *hoch*.
  - **Filter Bereich und Label** in der Reports-Box zeigen nur die Befunde eines Raums oder Labels; die betroffenen
    Objekte haben eine Spalte *Bereich*.
  - **Kürzere Texte:** Das Detail zeigt Beobachtung und *So gehst du vor*; Ursache und Auswirkung öffnen sich über
    *Warum & Auswirkung*. Ein Hinweis *„Gewollt so?“* erklärt, wie man einen gewollten Zustand mit HA-Mitteln
    kennzeichnet.
  - **Buttons sagen, was sie öffnen** – *Entität öffnen*, *Automation bearbeiten*, *Ablaufverfolgung öffnen*,
    *Integration öffnen*, *Geräteliste öffnen* … (beim Darüberfahren steht das genaue Ziel). Gruppen mit genau
    einem Objekt öffnen dieses Objekt; ein Link auf die gesamte Entitätenliste wird nicht mehr verwendet.
- **💾 Speicher & System:** eigener Abschnitt mit Karten für Speicher-Belegung, freien
  Speicher, RAM und CPU, dem Systemspeicher nach Kategorie sowie der Aufschlüsselung der
  größten Verbraucher.
- **Cloud-Datenfluss:** eigener Abschnitt, welche Integrationen Daten an externe/Cloud-Dienste
  senden.
- **Token-Hygiene:** Long-Lived-Tokens, die nie oder lange (> 90 Tage) nicht genutzt wurden,
  werden markiert (Kandidaten zum Widerrufen) – inkl. Sensor *„Ungenutzte Tokens“*.
- **Scan-Intervall am Gerät:** Auf der Geräteseite gibt es das Auswahlfeld
  **„HA Percyta Scan-Intervall“** mit *Manuell / Stündlich / Täglich / Wöchentlich / Monatlich*.
  Die Sensoren **„Letzter Scan“** und **„Nächster Scan“** zeigen transparent, wann der
  nächste automatische Lauf ansteht.
- **Button „HA Percyta Scan starten“** löst einen Scan sofort aus.
- **Sensoren:** Sicherheitsfunde, **offene Befunde**, Integrationen, Apps, API-Keys & Secrets,
  CPU-Auslastung, RAM-Auslastung, Speicher-Belegung und freier Speicher
  (mit Detail-Attributen wie High-Risk-Domains, Root-Apps oder Gesamt-/Frei-GiB).
- **Services:**
  | Service | Beschreibung |
  |---|---|
  | `ha_percyta.scan` | Scan ausführen, liefert Kennzahlen + Report-Pfad als Response |
  | `ha_percyta.export` | Aktuellen Report als Markdown-Text (Response) zurückgeben |

### Secrets im Klartext auslesen

Öffne die Box **🔐 API-Keys, Tokens & Secrets** und klicke neben dem Feld auf **Anzeigen**
(20 s sichtbar) oder **Kopieren**. Das geht nur für Admins, ist begrenzt und wird protokolliert.
Seit 1.2.2 steht der Klartext **nicht mehr** im Report oder in den Service-Antworten – die frühere
Option „Secrets maskieren“ wurde durch **„Klartext-Anzeige von Secrets erlauben“** ersetzt.

### Datenbank-Werkzeuge

Öffne **🗄️ Datenbank (Recorder) → 🛠️ Datenbank bearbeiten** oder nutze das **⋯**-Menü in einer Tabellenzeile.

Entitäten wählst du über ein **durchsuchbares Dropdown** aus (beim Löschen mit Mehrfachauswahl): Es
listet jede ID mit Daten in der Datenbank, nach Größe sortiert, mit Name, Anzahl Zustände/Statistikzeilen
und Kennzeichen (*ohne Entität*, *verwaist*, *deaktiviert*, *nicht aufgezeichnet*). Schnellfilter
(Datenleichen, Verwaist, Mit Statistik, Nicht aufgezeichnet), ein Domain-Filter und *„Alle Treffer
auswählen“* machen das Aufräumen in einem Rutsch einfach.

> ⚠️ **Änderungen an der Datenbank sind endgültig.** Ist die Datenbank beschädigt, startet Home
> Assistant nicht mehr richtig. Jede Aktion bietet deshalb **vorher eine Sicherung** an (Standard) –
> schlägt sie fehl, wird nichts verändert. Es läuft immer nur eine Aktion; während einer
> Datenbank-Migration gar keine. Alles landet im **Protokoll**.

| Werkzeug | Was es tut | Wie (nur offizielle Wege von Home Assistant) |
|---|---|---|
| 🔁 **Entität ersetzen** | Gerätetausch: Die **neue Entität übernimmt die ID der alten**, Verlauf und Langzeitstatistik (z. B. Energie-Dashboard) laufen nahtlos weiter. | Sicherung → alte Entität aus der Entitäten-Registry entfernen → neue Entität auf die alte ID umbenennen → optional den kurzen eigenen Verlauf der neuen Entität löschen. |
| ✏️ **Umbenennen** | Benennt eine Entität samt Verlauf und Statistik auf eine **freie** ID um. Geht auch nur für den Verlauf (Entität gibt es nicht mehr). | Umbenennen in der Entitäten-Registry (der Recorder zieht die Daten mit) bzw. `async_update_states_metadata` / Statistik-Metadaten. |
| 🗑️ **Daten löschen** | Drei getrennte Häkchen: **Verlauf** (Zustände & Ereignisse), **Kurzzeitstatistik** (5-Minuten-Werte) und **Langzeitstatistik** (Stundenwerte, z. B. Energie-Dashboard – standardmäßig aus). Alles oder **nur Daten älter als 7/30/90/365 Tage**. | `recorder.purge_entities` (`keep_days`), die Statistik-Löschfunktion des Recorders bzw. – für nur eine Tabelle oder einen Zeitraum – eine Recorder-Aufgabe im Recorder-Thread, genau wie Home Assistant selbst Zeiträume löscht. Die Metadaten bleiben, damit z. B. die Langzeitstatistik weiterläuft. |
| 🧹 **Aufräumen** | Löscht sofort alle Zustände, Ereignisse und Kurzzeitstatistiken der ganzen Datenbank, die älter als N Tage sind und kann sie danach **verkleinern** (repack/VACUUM). Langzeitstatistiken bleiben. Eine **Vorschau** zeigt vorher, wie viele Zeilen je Datenart gelöscht werden, die am meisten betroffenen Entitäten und den ungefähren Platz. | `recorder.purge` (`keep_days`, `repack`). |
| 👻 **Verwaiste Entitäten** | Entfernt Einträge aus der Entitäten-Registry, die keine Integration mehr bereitstellt – optional samt Verlauf und Statistik. Aktive Entitäten sind gesperrt. | Entitäten-Registry `async_remove` (+ Purge). Die Registry steckt im HA-Backup, nicht in der Datenbank-Kopie. |
| 💾 **Sicherungen** | Kopie der SQLite-Datenbankdatei (konsistente Online-Kopie, geprüft mit `PRAGMA quick_check`, die letzten 2 bleiben in `/config/ha_percyta_db_backups`) oder ein Home-Assistant-Backup. Zeigt Datenbankgröße, benötigten und freien Speicher; **„Vorhandene Percyta-Kopie ersetzen“** löscht bei knappem Speicher zuerst die alte Kopie. | SQLite-Backup-API · `hassio.backup_partial`/`backup_full` bzw. `backup.create_automatic`. |
| 📜 **Protokoll** | Wer hat wann was gemacht (inkl. Abrufe von Secrets). | Gespeichert in `.storage/ha_percyta_audit`. |

**Fortschritt & Hintergrund:** Jede Datenbank-Aktion läuft als **Hintergrund-Auftrag in Home Assistant**.
Der Dialog zeigt den aktuellen Schritt (z. B. *Sicherung: Datenbank wird kopiert*), einen Fortschrittsbalken
mit Prozent, die bisherige Dauer und eine Schätzung der Restzeit; **„Details (Protokoll)“** öffnet ein
Protokoll im Terminal-Stil mit jedem Schritt (gezählte Zeilen, Sicherung kopiert und geprüft, verbleibende
Zeilen, während der Recorder in Etappen löscht). Du darfst das **Fenster schließen** – die Aktion läuft
weiter. Eine Anzeige oben in der Leiste (⏳ … %) zeigt den Fortschritt und öffnet das Fenster jederzeit wieder.
Beim Löschen listet das Protokoll **jede Entität mit ihren Zeilen je Datenart** (Verlauf, Kurz-/Langzeitstatistik)
und dem ungefähren Platz, danach das **Ergebnis** (gelöschte Zeilen, ca. freier Platz in der Datenbank). Schlägt eine
Aktion fehl, klappt das Protokoll von selbst auf und zeigt den **Fehler rot mit der Original-Meldung** und was zu tun ist.

**Aufgeräumtes bereinigen & verkleinern:** *🧹 Datenbank aufräumen & verkleinern* fragt jetzt zuerst:
- **„Aufgeräumtes bereinigen & verkleinern“** (Standard) – für nach dem Aufräumen im Pflege-Center: zeigt **nur die
  Entitäten, die du in HA Percyta entfernt hast** (einzeln oder mit ihrem Gerät) und die noch Daten in der Datenbank
  haben. Du wählst, welche davon und **welche Datenarten** gelöscht werden – Verlauf ✓, Kurzzeitstatistik ✓,
  **Langzeitstatistik ☐ (standardmäßig aus, z. B. fürs Energie-Dashboard)** – danach wird die Datei verkleinert, erst
  dann wird der Platz wirklich frei. Andere verwaiste Daten werden hier nie angefasst (dafür *Daten löschen* /
  *Datenleichen* mit eigener Auswahl).
- **„Alte Daten löschen“** – alles älter als der gewählte Zeitraum, mit Vorschau, optional mit Verkleinern.

Das Protokoll zeigt Dateigröße und ungenutzten Platz darin, jede gewählte Entität mit ihren Zeilen, das Ergebnis und
während des Verkleinerns **alle 30 Sekunden** die Dauer und den Schritt (1/2: Kopie wird geschrieben, 2/2: Übertrag über
die WAL-Datei). SQLite meldet dabei keinen Prozentwert, deshalb läuft der Balken ohne. Zum Schluss: Dateigröße
vorher/nachher und der freigegebene Platz. Während des Verkleinerns Home Assistant bitte nicht neu starten. Nach dem Löschen von Daten bietet
das Auftragsfenster *„🧹 Jetzt bereinigen & verkleinern …“* an.

**Datenbankgröße:** Gelöschte Daten machen die Datenbank-Datei nicht sofort kleiner – der Platz wird intern frei und
von neuen Daten wiederverwendet. Kleiner wird die Datei erst nach **„🧹 Datenbank aufräumen & verkleinern“** (mit
*Verkleinern*) oder wenn Home Assistant sie selbst verkleinert – automatisch am **zweiten Sonntag jedes Monats** nach
dem nächtlichen Aufräumen (Recorder-Option `auto_repack`). Die Platzangaben sind Schätzungen (Dateigröße ÷ gezählte
Zeilen, nur SQLite).

Vor dem Ausführen lädt die **Vorschau** automatisch, sobald du Entitäten auswählst. Sie zeigt je ID die Anzahl der
Zustände und Statistikzeilen, den Zeitraum je Datenart (Verlauf, Lang- und Kurzzeitstatistik), die Einheit und den
aktuellen Zustand – beim Löschen zusätzlich den **frei werdenden Platz (ca.)** je Zeile und insgesamt – plus Warnungen (z. B. *abweichende Einheit*,
*alte Entität noch aktiv*, *neue Entität ohne `state_class`*, *Ziel hat schon Daten*). **Ausführen**
wird erst aktiv, wenn du bestätigst, dass die Änderung nicht rückgängig zu machen ist.

> **Zur Platz-Schätzung:** Es ist ein grober Durchschnitt (Datenbankgröße ÷ Zeilenzahl). Gelöschte Zeilen geben
> Platz *in* der Datenbank frei; die Datei selbst wird erst kleiner, wenn sie verkleinert wird – mit dem Werkzeug
> *Aufräumen* und *Verkleinern* oder durch die automatische Verkleinerung des Recorders am zweiten Sonntag im Monat
> (`auto_repack`, standardmäßig an).

**Zu wenig Speicher?** Die Sicherungs-Auswahl zeigt Datenbankgröße, benötigten und freien Speicher.
Reicht der Platz nicht für eine zusätzliche Kopie, wird *„Vorhandene Percyta-Kopie ersetzen“*
vorgeschlagen (die alte Kopie wird nur gelöscht, wenn der Platz danach reicht). Scheitert eine Sicherung
trotzdem am Speicher, listet das Fenster die vorhandenen Percyta-Kopien mit **Löschen**-Button und bietet
*Vorhandene Kopie ersetzen* oder *HA-Backup verwenden* an – geändert wurde bis dahin nichts. Tipp: Alte
Percyta-Kopien in `/config/ha_percyta_db_backups` zu löschen gibt Speicher frei.

**Auswahl & Vorschau:** Jedes Fenster mit Vorauswahl (z. B. *verwaiste Entitäten*, *Datenleichen*,
*verwaiste Geräte*) hat neben den gewählten Einträgen einen Button **„Alle abwählen“**. Über der Auswahl
wechselt der Button **☰ Liste / ▦ Kacheln** (oben rechts) zwischen kompakten Kacheln und einer **Liste** mit Name,
ID und Zustand – so lassen sich lange Auswahlen schnell sichten und einzelne Einträge mit × herausnehmen; ab 8
gewählten Einträgen filtert ein Suchfeld die Liste. Die Ansicht wird gemerkt. Die Vorschau
behält beim Laden die bisherige Tabelle, zeigt einen Hinweis, wenn noch nichts ausgewählt ist und
übernimmt eine eingetippte, noch nicht mit Enter bestätigte ID.

#### 💾 So werden Sicherungen verwaltet

Es gibt zwei Arten von Sicherung. Sie werden unterschiedlich behandelt:

**1. Percyta-Datenbankkopie** (Option *Kopie der Datenbank-Datei erstellen*, nur SQLite)

| | |
|---|---|
| **Wo** | `/config/ha_percyta_db_backups/`, Dateiname `home-assistant_v2_JJJJMMTT_HHMMSS.db` |
| **Vor dem Kopieren** | Der freie Speicher wird geprüft (Datenbankgröße + 512 MB Reserve). Die Kopie ist ein konsistenter Schnappschuss, während Home Assistant weiterläuft und wird mit `PRAGMA quick_check` geprüft; erst dann bekommt sie ihren endgültigen Namen. Bricht eine Kopie ab (z. B. Neustart oder Speicher voll), bleibt eine `*.part`-Datei liegen. Seit 1.2.8 zeigen das Fenster **💾 Sicherungen der Datenbank** und die Pflege-Center-Kachel solche Reste mit Größe und **Löschen**-Button; die nächste Kopie entfernt sie außerdem zuerst. |
| **Wie viele bleiben** | **Die letzten 2 Kopien.** Jede neue Kopie löscht automatisch die älteren – nur eigene Dateien von HA Percyta in diesem Ordner, nie etwas anderes. |
| **Löschen nach Alter?** | **Nein.** Eine Kopie bleibt, bis eine neuere sie aus den letzten 2 verdrängt oder du sie selbst löschst. |
| **Speicher knapp** | **„♻️ Vorhandene Percyta-Kopie ersetzen“** löscht die vorhandenen Kopien *vor* der neuen (nur, wenn der Platz danach reicht). |
| **Von Hand löschen** | **💾 Sicherungen der Datenbank** öffnen (Pflege-Center-Kachel *Letzte Percyta-Sicherung* → *Sichern …* oder *Datenbank → Datenbank bearbeiten → Sicherungen*). Das Fenster listet jede Kopie mit Datum und Größe und einem **Löschen**-Button. Die Datei selbst zu löschen (Samba, File Editor …) geht auch. Löschen im Fenster steht im **Protokoll** (*Sicherung gelöscht*). |
| **Zurückspielen** | Siehe *Datenbank-Kopie zurückspielen* weiter unten. |

**2. Home-Assistant-Backup** (Option *Home-Assistant-Backup erstellen*)

HA Percyta **bittet nur Home Assistant, es zu erstellen**:
- mit **Supervisor** (HA OS / Supervised): ein Teil-Backup *Home Assistant* (Konfiguration inkl. Datenbank) mit dem Namen
  `HA Percyta JJJJ-MM-TT HH:MM`; bei einer **externen Datenbank** (z. B. MariaDB) ein Voll-Backup, weil nur das sie enthält;
- ohne Supervisor (Core / Container): der eigene Backup-Dienst von Home Assistant (`backup.create_automatic`); den Namen
  wählt dann Home Assistant.

**HA Percyta löscht diese Backups nie.** Sie werden in Home Assistant verwaltet (*Einstellungen → System → Backups*),
auch über dessen eigene Aufbewahrungs-Einstellung. Ob diese Aufbewahrung auch für auf diesem Weg erstellte Backups gilt,
haben wir nicht geprüft – bitte die Backup-Einstellungen kontrollieren und alte Backups bei Bedarf selbst löschen.

> **Gut zu wissen:** Der Ordner mit den Percyta-Kopien liegt in `/config`. Ob er in deinen Home-Assistant-Backups
> landet, hängt von deinen Backup-Einstellungen ab (Annahme – nicht pro Einrichtung geprüft). Wenn nach einem Aufräumen
> alles funktioniert, kannst du die Kopie löschen, um Speicher zu sparen.

**Datenbank-Kopie zurückspielen:** Home Assistant stoppen, die Datei aus
`/config/ha_percyta_db_backups/` nach `/config/home-assistant_v2.db` kopieren, Home Assistant starten.
Bei einer externen Datenbank (MariaDB/PostgreSQL) gibt es keine Datei-Kopie – mit Supervisor wird ein
Voll-Backup erstellt, sonst bitte die Datenbank selbst sichern.

### 🧽 Pflege-Center (v1.2.2)

**Oben im Bericht** stehen zwei Karten nebeneinander: links **Risiko & Datenschutz** (Risiko-Verteilung
plus die Sicherheits- und Datenschutz-Kennzahlen – hier zählen nur *Sicherheits-Befunde*, alle anderen
Befunde stehen im Pflege-Center), rechts eine kompakte **Vorschau des Pflege-Centers** mit dem Ring
**Pflegebedarf**, einer Zeile pro Thema (Anzahl oder grünes ✓ – ein Klick öffnet direkt die passende
Aktion) und Schnell-Links zu *Befunde*, *Datenbank*, *Entität ersetzen*, *Daten löschen* und *Protokoll*.
**„Pflege-Center öffnen“** führt auf eine eigene Seite mit allen Kacheln, der Box **Reports** (dieselbe
Befunde-Box wie auf der Hauptseite), den Datenbank-Werkzeugen, einer laufenden Aktion und den letzten Aktionen.
Die Überschrift *Aufräumen & Prüfen* zeigt **„N Aufgaben offen“**; die Aufgaben stehen zuerst, *Konfiguration &
Dashboards* und *Ausgeschaltete Automationen* (zählen nicht zur Bewertung) am Ende. In der Liste unter **„Warum?“**
springt ein Klick auf einen Bereich zur Kachel, der Button rechts öffnet direkt das passende Fenster.
**Letzte Aktionen** stehen zu 10 je Seite; **„Verlauf leeren“** leert die Liste, **„Automatisch löschen“** (nie / 7 /
14 / 30 / 90 / 180 Tage) entfernt alte Einträge von selbst. Das Sicherheitsprotokoll zu Secrets (Anzeigen/Kopieren)
bleibt erhalten.

**Optik (seit 1.2.9).** Kacheln, Zeilen und Befund-Kategorien sind in der Farbe ihres Zustands eingefärbt (grün =
alles sauber, orange = offene Aufgaben, rot = hohes Risiko/Fehler, blau = Hinweis/prüfen, grau = reine Information) – auf der
Hauptseite wie im Pflege-Center; *Warum?* erklärt die Farben. Offene Aufgaben bekommen einen kräftigeren Rahmen mit leichtem Schein,
Kacheln, die nicht zur Bewertung zählen (*Konfiguration & Dashboards*, *Ausgeschaltete Automationen*), einen gestrichelten
Rahmen – sie stehen immer am Ende. Das Pflege-Center folgt *Breite Ansicht* / *Schmale Ansicht* der Hauptseite. Als Icons dienen Home-Assistant-Icons in einem farbigen Badge (der HTML-Export behält die Emojis).
Saubere Kacheln zeigen einen grünen Chip **✓ Alles sauber**, *Aufräumen & Prüfen* einen Fortschrittsbalken
(**„7 von 11 erledigt“**, auch in der Vorschau). Die Kopfzeile bleibt beim Scrollen mit Glas-Effekt oben stehen und lange
Tabellen bekommen einen eigenen Bildlauf mit fester Kopfzeile. Beim Laden und während des ersten Scans zeigen graue
Platzhalter, wo gleich Inhalt erscheint.

**Verlauf (seit 1.2.9).** Unter der Einleitung des Pflege-Centers zeigt eine kleine Kurve, wie sich der Pflegebedarf
entwickelt hat (z. B. *vor 11 Tagen: 18 % → jetzt 8 %*; beim Darüberfahren erscheinen alle Werte). HA Percyta speichert
je Scan einen Wert (bis zu 120) in seinem eigenen Speicher in Home Assistant – erfasst, wenn du dir den Scan in HA Percyta
ansiehst. Scans, die du nie öffnest, bleiben eine Lücke.

**Pflegebedarf (0–100 %).** Der Ring zeigt, wie viel zu tun ist – **0 % = alles in Ordnung** (grüner
Ring); je höher der Wert, desto mehr Pflege braucht dein System. Die Farbe richtet sich nach dem Wert:
bis 10 % grün, bis 35 % gelb, bis 60 % orange, darüber rot. **„Warum?“** zeigt, wie der Wert entsteht.
Jeder Bereich wird **im Verhältnis zur Größe deiner Installation** bewertet und hat ein festes
Höchstgewicht (zusammen 100 Punkte):

| Bereich | Max. Punkte | Volles Gewicht ab |
|---|---|---|
| Nicht verfügbare Entitäten | 20 | 20 % aller Entitäten |
| Integrationen mit Fehlern | 15 | 10 % aller Integrationen |
| Automationen/Skripte mit Problemen | 15 | 20 % aller Automationen + Skripte |
| Verwaiste Entitäten + Geräte | 10 | 5 % der Entitäten/Geräte |
| Speicherbelegung | 10 | zählt ab 80 %, voll bei 95 % |
| Datenleichen in der Datenbank | 5 | 20 % aller Zeilen |
| Alter des letzten Backups | 5 | zählt ab 7 Tagen, voll bei 30 Tagen (oder kein Backup) |
| Veraltete Tokens | 5 | 25 % aller Tokens |
| Offene Reparaturen | 5 | 10 |
| Fehler im Log | 5 | 20 |

Entitäten mit ausgenommenem Label (und Befunde auf *Erlaubt*, *Zurückgestellt* oder *Ausgeblendet*) zählen bei
*Nicht verfügbar* und *Verwaiste Entitäten* nicht mit – weder im Pflegebedarf noch in den Kacheln des Pflege-Centers.
| Ausstehende Updates | 5 | 10 |

Die Gewichtung ist eine Faustregel von HA Percyta, kein offizieller Home-Assistant-Wert.

Die Pflege-Center-Seite zeigt je eine Kachel pro Thema – mit Anzahl, einem Satz Erklärung und einem Button:
**Datenleichen in der Datenbank**, **verwaiste Entitäten**, **verwaiste Geräte**, **nicht verfügbare
Entitäten**, **Integrationen mit Fehler**, **Automationen mit Problemen**, **ausgeschaltete
Automationen**, **Befunde (Reports)**, **ungenutzte Tokens**, **Datenbank** (Größe/Aufräumen), **letztes HA-Backup**
(Größe des letzten Backups, Alter in der Beschreibung), **letzte Percyta-Sicherung** (Größe und Alter der neuesten
Datenbank-Kopie von HA Percyta, Anzahl der Kopien und belegter Speicher in `/config/ha_percyta_db_backups` – diese
steht auch in der Vorschau auf der Übersicht), **offene Reparaturen**,
**wichtige Fehler im Log**, **Konfiguration prüfen** (dieselbe Prüfung wie vor einem Neustart – ändert
nichts) und **verfügbare Updates**. Grüne Kacheln zeigen *„Alles sauber“*. Nach einer Aktion aktualisieren sich die Zahlen von selbst, sobald der neue Scan
fertig ist (oben: *„Daten werden aktualisiert …“*). Die **Zurück-Taste** der Maus/des Browsers führt vom Befund zurück ins
Pflege-Center und von dort zur Übersicht. *Automationen mit Problemen* zählt jede Automation/jedes Skript einmal – nur
offene Befunde mit Schweregrad hoch/mittel; ausgeschaltete Automationen zählen nicht. Jeder Button öffnet zuerst nur ein
Fenster mit Erklärung („Was passiert?“) und Vorschau – geändert wird erst nach deiner Bestätigung.

### ❗ Wichtige Fehler mit Diagnose (v1.2.2)

Jeder Eintrag unter **❗ Wichtige Fehler** ist anklickbar. Das Fenster zeigt die vollständige Meldung,
Quelle, Logger, Anzahl, erstes/letztes Auftreten und – falls vorhanden – das Ende des Tracebacks.
HA Percyta erkennt die **betroffene Integration** (Home Assistant oder eigene/HACS) und ordnet den
Fehler mit einfachen Regeln ein: *Abhängigkeit*, *Anmeldung (401/403)*, *Erreichbarkeit
(Zeitüberschreitung/Verbindung)*, *Entität*, *Programmfehler*, *Einrichtung*, *Datenabruf*, *Template*,
*eigene Integration* oder *unklar*. Zu jeder Einordnung gibt es eine kurze **mögliche Ursache** und
konkrete **Schritte** sowie Buttons: *Integration öffnen*, *Integration neu laden*, *Protokolle öffnen*
und *Meldung kopieren*. Die Diagnose ist eine automatische Einschätzung des Fehlertexts und kann
danebenliegen. Werte wie `api_key=…`, `token=…` oder `password=…` werden in den Log-Texten unkenntlich gemacht.

**Fehler quittieren (v1.2.6):** Wie Befunde lassen sich Fehler quittieren – mit **✓** in der Zeile, im Detail-Fenster
oder mit *Alle quittieren*. Ein quittierter Fehler wird ausgeblendet und zählt nicht mehr mit (Pflege-Center-Kachel,
Pflegebedarf, Report), **bis er erneut auftritt**: Sobald Home Assistant ihn wieder protokolliert (neue Zeit oder höhere
Anzahl), ist er wieder offen. *Quittierte anzeigen* listet sie auf, **↺** öffnet einen wieder. HA Percyta führt dafür
nur eine eigene Liste – das Log von Home Assistant selbst bleibt unverändert. Quittungen zu Fehlern, die nicht mehr im
Log stehen (z. B. nach einem Neustart), werden nach 30 Tagen vergessen.

- **Nicht verfügbare Entitäten deaktivieren oder entfernen** – das Fenster öffnet direkt mit der Liste der nicht
  verfügbaren Entitäten (ohne Entitäten mit ausgenommenem Label oder deren Befund auf *Erlaubt*, *Zurückgestellt* oder
  *Ausgeblendet* steht). *Deaktivieren* ist umkehrbar (Einstellungen ›
  Entitäten). *Aus Home Assistant entfernen* löscht die Entität aus der Entitäten-Registry, genau wie **„Löschen“** in
  den Entitäts-Einstellungen von Home Assistant – sie verschwindet damit auch unter ihrem Gerät; optional werden
  Verlauf und Statistik mit gelöscht, als Sicherung ist ein HA-Backup vorausgewählt (die Registry steckt darin). Stellt
  die Integration die Entität noch bereit, legt sie sie beim nächsten Neuladen oder Neustart wieder an – dann besser
  deaktivieren. Entitäten ohne Registry-Eintrag (meist YAML) werden gemeldet und lassen sich nur in der Konfiguration
  entfernen.
- **Integrationen neu laden**, die nicht laufen – aus dem Pflege-Center oder dem Befund. Der Name und **Öffnen ↗**
  führen direkt zur Integration in Home Assistant (dort stehen die genaue Fehlermeldung, Neu-Konfigurieren und
  Löschen). In Home Assistant ignorierte Entdeckungen zählen nicht – sie waren nie eingerichtet.
- **Verwaiste Geräte entfernen** – Geräte, deren Integration es nicht mehr gibt (neuer Befund *Verwaiste
  Geräte*); Geräte einer noch eingerichteten Integration sind gesperrt.

- **Zugriffstokens widerrufen** – Button in der Tabelle *Access Tokens* und im Befund *Ungenutzter
  Zugriffstoken*. Der Token deiner eigenen, aktuellen Sitzung ist geschützt. Wird protokolliert.
- **Automationen** – *Einschalten* direkt im Befund *Ausgeschaltete Automationen*; *Jetzt testen*
  (führt die Aktionen ohne Bedingungen aus) und *Einschalten* / *Ausschalten* (je nach aktuellem Zustand) in den
  Automations-Befunden. Seit 1.2.4
  wartet *Jetzt testen* auf den Lauf (max. 30 s) und zeigt das Ergebnis unter der Kopfkarte: erfolgreich
  (mit Dauer), fehlgeschlagen (mit Meldung und Schritt), übersprungen, läuft noch oder kein Lauf erkannt –
  mit Link zur Ablaufverfolgung. Automationen ohne `id:` haben keine Ablaufverfolgung, dort lässt sich nur
  „ausgelöst“ anzeigen.
- **Abkürzungen in Befunden** – *Datenleichen* → löschen, *Verwaiste Entitäten* → aus der Registry
  entfernen, *Datenbank-Hotspot* → alten Verlauf löschen.

### 🔊 TTS-Cache leeren (v1.2.9)

Home Assistant legt gesprochene Ansagen (Text-to-Speech) als Audiodateien in `/config/tts` ab. Ein kleiner 🗑-Button neben
*TTS-Cache* unter **Speicher & System** (größte Speicher-Verbraucher) und das Werkzeug **TTS-Cache leeren** im Pflege-Center
leeren ihn – HA Percyta ruft nach einer kurzen Erklärung die Home-Assistant-Aktion `tts.clear_cache` auf (wie in den
Entwicklerwerkzeugen) und protokolliert das. Einstellungen, Stimmen und Automationen bleiben; die nächste Ansage wird neu erzeugt.

### 🧰 ESPHome & Build-Dateien (v1.2.9)

ESPHome und Tessera legen Build-Ordner, Toolchains und Caches in ihren App-Daten ab – nach ein paar Updates sind das oft
mehrere GB. Die Box **ESPHome & Build-Dateien** (Hauptseite, *System & Details*) zeigt die Größe je App und ihre größten
Ordner (aus der Speicher-Übersicht des Supervisors).

- **ESPHome Device Builder:** **Build-Umgebung zurücksetzen** löscht die Build-Ordner aller Geräte, die heruntergeladenen
  Toolchains und die Caches – wie *Clean All* im ESPHome-Dashboard. YAML-Konfigurationen, Secrets und Geräte-Infos
  bleiben; der nächste Build je Gerät lädt die Toolchains neu herunter und dauert länger. Laufende Kompilier- und
  Installationsaufträge in ESPHome werden abgebrochen. Ab ESPHome 2026.12 entfernt **Veraltetes entfernen**
  (`esphome prune`) nur Toolchain-Versionen, die ESPHome nicht mehr nutzt, sowie den Download-Cache von PlatformIO.
  HA Percyta nutzt dieselbe Verbindung zum Device Builder wie die ESPHome-Integration von Home Assistant, zeigt den
  Fortschritt und protokolliert die Aktion. Voraussetzung ist der aktuelle ESPHome Device Builder (mit `/ws`-Schnittstelle).
- **Tessera:** Tessera räumt seine Build-Dateien selbst auf (Tessera → Einstellungen → Build-Dateien, auf Wunsch
  automatisch nach jedem Build). Aus Sicherheitsgründen nimmt Tessera diesen Befehl nur über die eigene Oberfläche an –
  HA Percyta zeigt deshalb die Größe und öffnet Tessera.

### 📦 Marketplace (HACS): ungenutzte Integrationen & Cards (v1.2.9)

„Mal eben ausprobieren“ hinterlässt oft Reste. Die Box **Marketplace: ungenutzte Integrationen & Cards** (Hauptseite,
*System & Details*) listet alles, was per Marketplace installiert ist – mit Art, Version, Größe und Nutzung. Dazu gibt es
die Kachel **Ungenutzte Erweiterungen** im Pflege-Center (zählt nicht zum Pflegebedarf). Seit Home Assistant 2026.11 ist
HACS als **Marketplace** fest eingebaut; auf älteren Versionen nutzt HA Percyta HACS und die Box heißt dann *HACS*.

- **Integration ungenutzt:** nicht eingerichtet und von Home Assistant nicht geladen (auch nicht per YAML).
- **Card genutzt:** ein im Dashboard verwendeter Kartentyp (`custom:…`) gehört zur Card – er steht in ihren Dateien oder
  passt zu ihrem Namen (z. B. `mushroom` → `custom:mushroom-entity-card`) – oder eines ihrer Elemente kommt vor (z. B. `card_mod`).
- **Card ungenutzt:** ihr eigener Kartentyp lässt sich erkennen und kommt in keinem Dashboard, keiner Automation, keinem
  Skript und keinem Theme vor.
- **Unklar:** HA Percyta konnte es nicht sicher feststellen (z. B. eine Erweiterung bzw. ein Style-Modul ohne eigenen Kartentyp oder
  ein Dashboard war nicht lesbar) – dann wird nichts als ungenutzt gemeldet. Cards, die nur an anderer Stelle genutzt werden (z. B.
  `extra_module_url`), erkennt HA Percyta eventuell nicht – also vor dem Entfernen kurz drüberschauen.

**Deinstallieren …** funktioniert genau wie das Deinstallieren im Marketplace (bzw. in HACS): Die Dateien werden gelöscht – bei Cards auch die
Dashboard-Ressource. Eingerichtete Integrationen lassen sich hier nicht entfernen. Nach einer Integration Home Assistant
neu starten, nach einer Card das Browser-Fenster neu laden. Über HACS kannst du alles jederzeit wieder installieren.
Marketplace, HACS und HA Percyta selbst werden nie angeboten. Jede Deinstallation landet im Protokoll.

### 📊 Dashboard-Card & Badge (v1.3.0)

Das Pflege-Center auf deinem Dashboard: **HA Percyta Pflege-Center** (`custom:ha-percyta-card`) und das Badge
**HA Percyta Pflegebedarf** (`custom:ha-percyta-badge`) stehen in der Kartenauswahl – ohne Ressource, nichts zu installieren.

- Ring mit Pflegebedarf, Stufe, offene Aufgaben, Fortschritt und **Das bringt am meisten**.
- Kacheln mit offenen Aufgaben (oder allen Bereichen) – ein Tipp öffnet die passende Stelle in HA Percyta.
- Optionen im visuellen Editor: Titel, Kacheln (offene Aufgaben / alle / keine), „Das bringt am meisten“,
  **nur einblenden, wenn es etwas zu tun gibt**, kompakt.
- Benutzer ohne Admin-Rechte sehen Wert und Stufe (das Panel selbst ist nur für Admins).

```yaml
type: custom:ha-percyta-card
tiles: open        # open | all | none
show_top: true
hide_when_clean: false
compact: false
```

Dazu gibt es den neuen Sensor **HA Percyta Pflegebedarf** (in %, mit Stufe und offenen Aufgaben als Attribute) – z. B.
für Automationen. Der Pflegebedarf wird jetzt in Home Assistant selbst berechnet. Dadurch wird der Verlauf bei jedem
Scan festgehalten, auch ohne geöffnetes Panel.

### 🤖 KI-Zugriff (v1.3.0)

HA Percyta stellt seine Werkzeuge als eigene KI-Schnittstelle **„HA Percyta“** bereit (ab Home Assistant 2026.11).
Wie eine KI sie bekommt, hängt davon ab, wo sie läuft:

- **KI-Programme außerhalb von Home Assistant (MCP):** Sie verbinden sich mit der Integration **Model Context
  Protocol Server** von Home Assistant. Mit ihrer Standard-Einstellung gibt sie alle KI-Werkzeuge frei – HA Percyta
  ist dann automatisch dabei. Ab Home Assistant 2026.12 gibt es zusätzlich eine eigene Adresse nur mit den Werkzeugen
  von HA Percyta: `/api/mcp/ha_percyta` (nur für Administratoren). Wie du ein Programm verbindest, steht in der
  [Anleitung des MCP-Servers](https://www.home-assistant.io/integrations/mcp_server/).
- **KI-Assistent in Home Assistant (Assist):** Ein Gesprächsagent (OpenAI, Google, Anthropic, Ollama …) bekommt nur
  die KI-Werkzeuge, die bei ihm angehakt sind. In den Optionen des Gesprächsagenten (Zahnrad) unter *KI-Werkzeuge*
  zusätzlich **HA Percyta** anhaken. Das klappt nur, wenn ein Administrator in der App oder im Browser schreibt –
  Sprachgeräte haben keinen Benutzer, dort lehnt Home Assistant die Anfrage eines Gesprächsagenten mit HA Percyta
  ab. Für den Chat am besten einen eigenen Agenten nutzen.

Dann einfach fragen, z. B. *„Starte einen Scan in Percyta“* oder *„Lass Percyta einen Scan ausführen“* (braucht *Änderungen erlauben*), *„Was muss ich in
meinem Home Assistant pflegen?“*, *„Wo wird light.kueche verwendet?“* oder *„Welche Integrationen haben riskante
Zugriffe?“*. Die Seite **KI-Zugriff** zeigt, ob der MCP-Server eingerichtet ist und bei welchen Gesprächsagenten
HA Percyta angehakt ist.

Du entscheidest im **Pflege-Center › ⚙️ (oben rechts) › KI-Zugriff**:
- **Standardmäßig aus.** Ohne deine Freigabe bekommt die KI keine Werkzeuge.
- **Nur lesen** ist Standard. **Änderungen erlauben** schaltet zusätzlich frei: Scan starten, Befund-Status setzen,
  Integration neu laden, Entitäten deaktivieren, TTS-Cache leeren.
- Jedes Werkzeug hat einen eigenen Schalter – das wirkt auch mitten im Gespräch.

Immer so, egal was eingestellt ist: Secrets, API-Keys, Token-Werte und IP-Adressen gibt HA Percyta nie an eine KI
(nur Anzahlen). Nur angemeldete Admins, nie Sprachassistenten ohne Benutzer. Löschen oder Entfernen gibt es über die
KI nicht. Jeder Aufruf (auch jeder abgewiesene Versuch) steht im Protokoll.

Das gilt auch für die allgemeinen KI-Werkzeuge von Home Assistant selbst (z. B. das Set *Home Assistant* im
MCP-Server, das jede Aktion aufrufen kann, oder Assist): Die Aktion `ha_percyta.scan`, der Scan-Knopf und die
Intervall-Auswahl halten sich an die Einstellungen oben – ein Scan nur mit *Änderungen erlauben*, das Intervall nie.
Den Bericht aus `ha_percyta.export` bekommt eine KI nie. Was das Set *Home Assistant* sonst darf (Licht, Skripte,
Neustart …), regelt Home Assistant – soll eine KI nur an HA Percyta, nutze die eigene Adresse `/api/mcp/ha_percyta`.

### 🧪 Prüfungen & Ausnahmen (v1.3.0)

**Pflege-Center › ⚙️ (oben rechts) › Prüfungen & Ausnahmen**: Schalte Prüfungen ab, die dich nicht interessieren – und nimm
**Etagen**, **Bereiche** oder **einzelne Objekte** (Entitäten, Automationen, Geräte, Dashboards) aus – z. B. die
Weihnachtsbeleuchtung. Entitäten, die nur über ihr Gerät in einem Bereich stecken, sind mit ausgenommen; eine Etage
umfasst alle ihre Bereiche – ganz ohne Labels. Ausgeschaltetes zählt nicht zum Pflegebedarf und erscheint nicht als Befund; seine Befunde gelten
nicht als „behoben“. Wirkt ab dem nächsten Scan.

Die Box **Labels** auf derselben Seite zeigt alle Labels aus Home Assistant – markiere die, deren Objekte nicht bewertet
werden sollen. Das ist dieselbe Einstellung wie die Label-Box unter Reports und in den Optionen der Integration; beim
Speichern startet ein neuer Scan. So stellst du alles auf einer Seite ein.

Die Box **Icon-Bibliotheken** zeigt jedes Icon-Kürzel aus Dashboards und Entitäten mit Status (eingebaut, installiert,
im Browser geladen, nicht gefunden). Nimm eine ganze Bibliothek oder einzelne Icons aus (z. B. ein MDI-Icon, das erst
ein neueres Frontend kennt) – sie fallen dann aus *Icon-Bibliothek fehlt* und *Icon gibt es nicht* heraus.

### 🆕 Neue Prüfungen (v1.3.0)

- **Öffentliche Dateien in www** – alles in `/config/www` ist ohne Anmeldung unter `/local/…` abrufbar. Heikle
  Dateitypen (Konfiguration, Daten, Logs, Dokumente, Schlüssel) werden markiert, Dateien, auf die nichts verweist,
  bekommen einen Hinweis. Der Marketplace-Ordner und Ordner von Karten/Themes bleiben außen vor.
- **Batterien fast leer** (unter 20 %).
- **Dashboards:** Icons, die das Frontend nicht hat, Themes, die es nicht gibt, Links auf Ansichten oder Dashboards, die
  es nicht gibt, Sichtbarkeits-Regeln für gelöschte Benutzer.
- **Icon-Bibliothek fehlt:** Icons mit Kürzel (z. B. `phu:`, `hue:`) in Dashboards und Entitäten-Einstellungen, deren
  Icon-Bibliothek nicht (mehr) installiert ist – dort erscheint kein Icon. HA Percyta findet Icon-Bibliotheken in
  `/config/www` (samt Marketplace/HACS) und `custom_components`; Bibliotheken, die der Browser geladen hat, gelten
  30 Tage als installiert. Icon-Bibliotheken aus dem Marketplace/HACS gelten jetzt als *in Benutzung*, sobald eines
  ihrer Icons genutzt wird (bisher *unklar*).
- **Das bringt am meisten:** Unter dem Ring zeigt das Pflege-Center, welcher Bereich den Wert am stärksten erhöht – mit
  Button dorthin.

> **Erwarteter Log-Eintrag beim Ersetzen:** Der Recorder schreibt *„Cannot migrate history for
> entity_id … because the new entity_id is already in use“*. Das ist gewollt – genau dadurch schreibt
> die neue Entität im bestehenden Verlauf der alten ID weiter.

## Changelog

Siehe [CHANGELOG_de.md](CHANGELOG_de.md) (English: [CHANGELOG.md](CHANGELOG.md)).

## Risikoklassifizierung

| Stufe | Bedeutung |
|---|---|
| 🟢 Low | Keine externen Zugriffe, keine sensiblen Daten |
| 🟡 Medium | Externer/Cloud-Zugriff, gespeicherte Secrets oder Systembezug |
| 🔴 High | GPS, Kamera oder Root-/System-/Supervisor-Zugriff |

## Hinweis

Scans **lesen** ausschließlich – sie verändern nichts an deiner Installation. Verändert wird nur
etwas über die Aktions-Buttons (Datenbank-Werkzeuge, verwaiste Entitäten, Tokens widerrufen,
Automationen ein/aus, ESPHome-Build-Umgebung, TTS-Cache, Deinstallieren per Marketplace/HACS – und nur mit deiner Freigabe – KI-Werkzeuge) und nur, wenn du sie selbst startest (mit Bestätigung und, wo nötig, Sicherung). Gespeichert werden eigene Daten (Risiko-Overrides, Befund-Status und -Verlauf,
„Zuletzt behoben“, Vergleichsstand für „Neu seit letztem Scan“, Protokoll).
Reports werden lokal im gewählten Ausgabeverzeichnis gespeichert.

