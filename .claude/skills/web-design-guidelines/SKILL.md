---
name: web-design-guidelines
description: "UI-Code gegen die Vercel Web Interface Guidelines prüfen (Barrierefreiheit, Fokus, Formulare, Animation, Typografie), Befunde als datei:zeile. Bei „UI prüfen“, „Code-Review Oberfläche“."
metadata:
  author: vercel
  version: "1.1.0"
  argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Read the bundled guidelines at [references/command.md](references/command.md)
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format

## Guidelines Source

The rules are bundled with this skill in the [references/command.md](references/command.md) file. Read that file before each review. Do not fetch rules from the network.

The snapshot is pinned to a specific upstream commit:

Source: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md

SHA-256: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`

The file contains all the rules and output format instructions.
Where it says `$ARGUMENTS`, use the files or pattern the user asked to review.

## Aktualisieren der Regeln (Projektregel)

Die Regeln werden nie live aus dem Netz geladen. Eine neue Fassung von `references/command.md` nur
übernehmen nach Prüfung wie bei einem neuen Fremd-Skill (skill-security-auditor, Datei vollständig lesen),
dann Quelle, Commit und SHA-256 oben sowie `HERKUNFT.md` anpassen.

## Deutschland: Abweichungen für deutschsprachige Seiten

Diese Punkte ersetzen die englischen Regeln in `references/command.md`:
- Anführungszeichen „…“ (unten-oben), nicht “…”. Halbe: ‚…‘.
- Keine englische Title Case: Überschriften und Buttons in normaler deutscher Schreibung.
- Zahlen und Preise im deutschen Format: `Intl.NumberFormat('de-DE')`, 1.234,50 €, Leerzeichen vor €.
- Datum `Intl.DateTimeFormat('de-DE')`, Uhrzeit 24-Stunden.
- Ansprache: einheitlich du oder Sie, nicht gemischt.
- Cookie- und Tracking-Hinweise: nur mit Einwilligung laden (DSGVO, § 25 TDDDG), siehe Projektregeln.

## Usage

When a user provides a file or pattern argument:
1. Read [references/command.md](references/command.md)
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.
