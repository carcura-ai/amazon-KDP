---
name: google-werbung
description: "Carcura-Suchanzeigen bei Google über Windsor.ai planen, anlegen, prüfen (45 km um Walterschen, Phrase/Exact, RSA nach Vorgabe, Freigabe vor Geldausgabe, wöchentliche Suchanfragen). Bei /google-werbung, „Google-Werbung“, „Suchanzeige“, „Google-Kampagne“."
---

# Google-Werbung für Carcura

## Auftrag vom Nutzer (Kurzform genügt)
`Google: <Leistung> · <€ pro Tag> · <bis Datum>`
Fehlt etwas: sinnvoll annehmen (bestehendes Tagesbudget, kein Enddatum, Leistung nach Saison) und im Vorschlag kennzeichnen.

## Ablauf
1. **Lesen:** Windsor `google_ads`, Konto 919-151-5213. Laufende Kampagnen, Budget, Conversions, Suchanfragen der letzten 14 Tage.
   Keine zweite Kampagne mit denselben Keywords (sonst konkurrieren sie gegeneinander).
2. **Vorschlag zeigen**, nichts anlegen: Struktur (eine Anzeigengruppe je Leistung), Keywords, RSA nach
   `references/rsa-output-spec.md`, Negative, Assets, Budget, Gebotsstrategie, Abbruchregel.
3. **Erst nach „OK Google“:** `create_campaign` (pausiert) → `create_ad_group` → `push_keywords` → `create_responsive_search_ad`
   → `push_negative_keywords` → `create_ad_asset` (Anruf, Sitelinks, Callouts, Snippets, Bild) → `set_campaign_geo_targeting`
   → `update_campaign_settings` (Suchpartner/Display aus, Standort „Präsenz“).
4. **Aktivieren** (`enable_campaign`) nur nach zweitem OK auf die Windsor-Vorschau (confirmation_token). Budget-Erhöhungen genauso.
5. **Nachlesen** und dem Nutzer melden, was live ist. Jede Woche Suchanfragen prüfen, Ergebnis in `carcura-web/werbung/KAMPAGNEN.md`.

## Feste Regeln (siehe CLAUDE.md „Werbeanzeigen“)
- Standort: 45 km um 50.685111, 7.561778, Option **„Präsenz: Personen, die sich dort aufhalten oder regelmäßig dort sind“**
  (Google-Gegenstück zu „wohnen“), nie „Interesse“. Nie ganz Deutschland.
- Netzwerk: nur Google-Suche. Suchpartner und Displaynetzwerk aus.
- Keywords: **Phrase und Exact**, kein Broad, bis 30 Conversions erreicht sind. Je Anzeigengruppe ein Thema.
- Gebot: „Klicks maximieren“ mit CPC-Obergrenze, bis ≥ 15 Conversions in 30 Tagen da sind; dann „Conversions maximieren“,
  ab 30 Conversions Ziel-CPA (`references/google-search-playbook.md`).
- Conversions: cc_anfrage, cc_anruf, cc_whatsapp und Anrufe aus der Anzeige. Bewertet wird nach Anfragen, nicht nach Klicks.
- Texte: ghost-Stil, Ort nennen, echte Ab-Preise von carcura.info, Kleinunternehmer-Endpreis, nie „inkl. MwSt.“,
  keine Superlative oder Garantien (UWG), keine fremden Marken.
- Negative nur aus echten Suchanfragen oder klar fremden Absichten (Werkstatt, Folierung, Waschstraße, Jobs, Teile, gebraucht).
  „autowäsche“ bleibt erlaubt (Handwäsche-Angebot).
- Kleinste umkehrbare Änderung zuerst; Fakten, Vermutungen und fehlende Daten getrennt melden (`references/audit-guardrails.md`).
- Abbruchregel: 60 € ohne Anfrage → Suchanfragen, Anzeigentext und Zielseite prüfen, nicht Budget erhöhen.

## Referenzen
- `references/google-search-playbook.md` – Struktur, Absichtsleiter, Gebote, Suchanfragen-Routine (ursprünglich B2B; Grundsätze gelten).
- `references/rsa-output-spec.md` – Pflichtformat für Anzeigen (Zeichengrenzen, Reihenfolge, Selbstprüfung, Abschnitt Deutschland).
- `references/audit-guardrails.md` – Prüfregeln für Konten (bestanden/offen/unbekannt, keine erfundenen Negative).
- `references/agrici-local-service.md` – Fragen und Tore für lokale Dienstleister.
