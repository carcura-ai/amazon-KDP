---
name: team-audio
description: "Tonplan für Videos in vier Rollen: Klangregie, Sounddesign, Untertitel/Barrierefreiheit, Technik/Mischung. Bei jedem Video mit Ton vor dem Mischen anwenden (Alex, 02.01.2027: für alle neuen Whyopener-Videos). Bei /team-audio, „Tonplan“, „Sounddesign“."
---

# Team Audio (Fassung für Videos)

Angepasst aus `team-audio` von Donchitos/Claude-Code-Game-Studios (MIT, Commit abc0de7, Original in `references/`).
Das Original ist für Computerspiele: Shell-Hook, Unteragenten und Spielcode sind hier entfernt. Die Rollen arbeitet
Claude nacheinander selbst ab, ohne Unteragenten und ohne Rückfragen, wenn für den Kanal eine Dauerfreigabe gilt.

Ergebnis je Video: `TON.md` im Folgenordner, danach `sfx.json`/Mischung genau nach diesem Plan.

## 1. Klangregie (audio-director)
- Ein Satz Klangidee: Material und Raum der Folge (z. B. „Werkstatt: Metall, Holz, trocken und nah“).
- Gefühl je Abschnitt: Einstieg · Rätsel · Erklärung · Auflösung · Schluss. Wo wird es bewusst still?
- Rangfolge: Stimme > Schlüsselgeräusch > Musik > Raumton. Nie zwei laute Ereignisse zugleich.
- Klangpalette: höchstens 6–8 Geräuschfamilien, die zum Gegenstand gehören. Allgemeine Pops und Whooshes sind Reserve, nicht Standard.

## 2. Sounddesign (sound-designer)
Tabelle, eine Zeile je Ereignis:

| Zeit/Wort | Auslöser im Bild | Geräusch (Material, Größe, Abstand) | Rolle | Pegel | Varianten |
|---|---|---|---|---|---|

- Jede sichtbare Berührung bekommt ihr echtes Material. Wiederholt sich etwas, mindestens 2–3 Varianten.
- Aufbau großer Momente: Ursache → Weg → Aufprall → Nachklang.
- Jeder Ort hat einen leisen, durchgehenden Raumton.
- Die Figur „Why“ hat eigene, immer gleiche Laute (Blinzeln, Hüpfen, Staunen), leise und kurz.
- Frequenzen: Geräusche unter Sprache nicht zwischen 1 und 4 kHz stapeln; lieber tiefer, kürzer oder in Sprechpausen.

## 3. Untertitel und Barrierefreiheit (accessibility)
- Ohne Ton muss die Folge verständlich sein: Jede Aussage steht im Untertitel **und** im Bild. Fehlt eins → **BLOCKIERT**, erst beheben.
- Keine plötzlichen lauten oder schrillen Töne (nichts über 6 kHz mit hohem Pegel, kein Sprung über 10 dB zum Umfeld).

## 4. Technik und Mischung (technical)
- Spuren getrennt: Stimme, Musik, Geräusche, Raumton. Musik senkt unter Sprache ab.
- Ziel −14 LUFS (±0,5), Spitze höchstens −1 dBTP. Geräusche sitzen auf ±1 Bild genau.
- Nur eigene, CC0- oder sonst klar lizenzierte Töne; Herkunft in `TON.md`.

## 5. Prüfung (nur messbar, Claude kann nicht hören)
1. Sprache gegen Skript ≥ 97 % in der **fertigen Mischung**.
2. Lautheit und Spitze gemessen.
3. Stimme liegt in jedem Satz mindestens 8 dB über Musik + Geräuschen.
4. Jedes geplante Ereignis ist in der Mischung nachweisbar, kein ungeplantes dabei.
5. Ehrlich melden: gemessen ja, angehört nein. Alex hört einmal gegen.

**Urteil:** FERTIG, oder BLOCKIERT mit Grund.
