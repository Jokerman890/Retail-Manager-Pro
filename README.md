# Rechner Pro - Point of Sale (POS) MVP

Rechner Pro ist eine moderne, auf den Cannabis-Verkauf (z.B. für Cannabis Social Clubs oder Dispensarys) spezialisierte Point-of-Sale (POS) Web-Anwendung.
Die Applikation ist als Frontend-MVP (Minimum Viable Product) konzipiert und speichert alle Daten lokal im Browser (LocalStorage).

## Features

- **Kassensystem (POS):** Optimiert für Gramm-Verkäufe mit Schnelleingabe-Buttons.
- **Rabatt-System:** Prozentuale Rabatte direkt an der Kasse anwenden.
- **Zahlungsarten:** Bar, Karte und Offen (auf Rechnung / Schulden).
- **Quittungen / Belege:** Automatischer Kassenbon nach jedem Verkauf mit Browser-Druckdialog.
- **Kunden- & Schuldenverwaltung:** Kunden anlegen, Verkäufe zuweisen und Zahlungen/Schulden über WhatsApp anmahnen.
- **Abgabelimit-Warnung:** Optionale Prüfung auf das gesetzliche Tageslimit (z.B. 25g pro Kunde).
- **Tagesabschluss (Kassensturz):** Z-Bon Generierung mit Berechnung der Kassendifferenz (Soll vs. Ist).
- **Dashboard & Statistiken:** 7-Tage Umsatz-Chart und Kernmetriken.
- **Warenwirtschaft:** Produkte (Sativa, Indica, Hybrid, Hasch, Zubehör) verwalten und Bestände verfolgen.
- **Sicherheit:** PIN-Schutz für die App mit Auto-Lock.
- **Lokale Datenspeicherung:** Komplett offline-fähig durch LocalStorage-Nutzung. Export/Import Funktion in den Einstellungen.

## Tech-Stack

- React (Frontend)
- Tailwind CSS v4 (Styling)
- Framer Motion (Animationen)
- Recharts (Diagramme)
- shadcn/ui (UI Komponenten)
- Lucide React (Icons)
- Wouter (Routing)

## Versionierung

Web-Version [1.1.1](docs/releases/1.1.1.md) · [Änderungsprotokoll](CHANGELOG.md)

### Changelog v1.1.0
- Hinzugefügt: Kassenbon/Quittungs-Ansicht nach Verkaufsabschluss
- Hinzugefügt: Tagesabschluss (Kassensturz) mit Z-Bon
- Hinzugefügt: Abgabelimit-Warnung (25g) für zugeordnete Kunden (in den Einstellungen deaktivierbar)
- Hinzugefügt: Rabatt-Funktion (in %) im Kassenbereich
- Hinzugefügt: Cannabis-spezifische Demo-Produkte (Sativa, Indica, Hybrid, Hasch, Zubehör)
- Aktualisiert: Optimierte POS-Oberfläche für den Verkauf in Gramm
- Hinzugefügt: WhatsApp Integration für Zahlungserinnerungen bei Kunden

Alle Daten werden im LocalStorage unter dem Key `rechner_pro_state_v1` gespeichert.

## Web lokal prüfen

Linux, Node 24.24.0, npm 11.21.3 und Python 3.12 verwenden. In einem frischen Checkout ausführen.

```bash
set -e
npm ci --ignore-scripts --no-audit --no-fund
npm ls --all
npm run check
npm test
NODE_ENV=production npm run build
venv=$(mktemp -d)
python3 -m venv "$venv"
source "$venv/bin/activate"
pip install playwright==1.62.0
python -m playwright install chromium
python tests/web_smoke.py
npm audit --omit=dev
npm audit
npm sbom --sbom-format cyclonedx > "$venv/retail-sbom.json"
```

Der Browserlauf startet den gebauten Server kurzzeitig auf einem freien Port. In einer isolierten Testumgebung ausführen. Für vorhandenes Chromium kann CHROMIUM_PATH gesetzt werden. Der Test nutzt ein temporäres Profil und synthetische Daten. Der Druckdialog wird simuliert und das Drucklayout im Browser gerendert.
