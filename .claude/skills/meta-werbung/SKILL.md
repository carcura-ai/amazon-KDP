---
name: meta-werbung
description: "Carcura-Anzeigen auf Facebook/Instagram über Windsor.ai schalten, prüfen, korrigieren (45 km um Walterschen, Chat- oder Formular-Ziel, Freigabe vor Geldausgabe). Bei /meta-werbung, „Werbung schalten“, „Kampagne prüfen“."
---

# Meta-Werbung für Carcura

## Auftrag vom Nutzer (Kurzform genügt)
`Werbung: <Leistung/Angebot> · <€ pro Tag> · <bis Datum> · <Material>`
Material: Link zu einem Instagram-/Facebook-Post, „Post von heute“ oder ein öffentlicher Bild-/Video-Link.
Fehlt etwas: sinnvoll annehmen (5 €/Tag, 14 Tage, letzter passender Post) und im Vorschlag kennzeichnen.

## Ablauf
1. **Lesen:** `get_connectors` (Konto „Carcura Gbr“, 4466807416930043), laufende Kampagnen und Ergebnisse prüfen. Keine zweite Kampagne zum selben Thema starten.
2. **Vorschlag zeigen**, nichts anlegen: Ziel, Standort, Text (ghost), Überschrift, Button, Budget, Laufzeit, Abbruchregel.
   **Motive immer vorher zeigen** (Kontaktbogen mit Standbildern je Video: Anfang, 2,5 s, Mitte, Ende) – vom Nutzer verlangt 26.11.2026.
3. **Erst nach „OK Werbung“:** per Windsor `create_campaign` → `create_adset` → `create_ad` (oder `boost_post`), alles **pausiert**.
4. **Aktivieren** nur nach zweitem OK auf die Windsor-Vorschau (confirmation_token). Budget-Erhöhungen genauso.
5. **Nachlesen** und dem Nutzer melden, was live ist. Nach 3–4 Tagen Ergebnis prüfen.

## Feste Regeln (siehe CLAUDE.md „Werbeanzeigen“)
- Standort: 45 km um 50.685111, 7.561778 (seit 01.12.2026), Wohnort, Standorterweiterung aus. Nie ganz Deutschland.
- Ziel nur: **Instant-Formular (Leads)** oder **Chat (WhatsApp/Messenger) mit Begrüßung und Antippfragen**.
  Nie: Profilbesuche, Interaktionen, Videoaufrufe, Reichweite – die liefern keine Anfragen.
- Button: „Nachricht senden“, „WhatsApp-Nachricht“ oder „Angebot anfordern“, nie „Jetzt buchen“ ohne Buchungsseite.
- Text: Ort, Leistung, echter Ab-Preis aus CARCURA-DATA.json, Frist, Handlungsaufforderung. Kein Festpreisversprechen,
  Kleinunternehmer-Endpreis, Waschset-Wert nicht nennen, KI-Bilder kennzeichnen.
- Platzierungen: seit 01.12.2026 nur Instagram Feed + Stories (Facebook-Leads antworteten nicht). Reels/Marketplace nur als Test.
- **Keine Motive aus der Anfangszeit der Halle** (Beiträge vor ca. September 2026, z. B. Audi A6, Mercedes E 300, Cupra, Fiat). Neuere Videos bevorzugen; der Nutzer wählt gern selbst nach Aufrufen (z. B. schwarzer M2).
- Reels mit Musik aus der Instagram-Bibliothek lassen sich nicht als Anzeige laden (Meta-Fehler 222, z. B. M2 G87 vom 07.10., Mini vom 05.06.). Dann Originalvideo ohne Musik vom Nutzer anfordern.
- Keramik-Anzeigen laufen als Formular (Auto, Vorname, Telefon) mit WhatsApp-Link auf der Abschlussseite (Formular 2377165203033618).
- Lieber **eine** Dauerkampagne mit wechselnden Anzeigen als viele Kurzkampagnen (jede startet die Lernphase neu).
- Bewertet wird nach Anfragen aus dem Umkreis, nicht nach Klicks oder „Interaktionen“.
- Abbruchregel: 50 € ohne Anfrage → Angebot/Video tauschen, nicht Budget erhöhen.

## Formate (live geprüft 12.12.2026)
- **Formular- oder Chat-Anzeige in Stories:** Instagram zeigt die erste Formularfrage bzw. Antippfragen als weiße Karte über 64–92 % der Bildhöhe (16–84 % Breite). **Vor dem Hochladen Standbilder mit eingezeichneter Karte zeigen (Pflicht).** Video-Inhalte nur 14–60 %, kein eigener CTA-Knopf im Video. Details: `reel-producer/references/regie-regeln.md`, Regel „Formular-Karte in Stories“.
- Erste Formularfrage = sichtbarer Teil der Anzeige: kurz, klar, höchstens 3 Antworten.
