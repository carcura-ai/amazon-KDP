# Motorrad-Handyhalter „Klick“ (Konzept A): Kalkulation und Verkaufsprüfung

Stand 19.12.2026. Die Preise sind Marktspannen aus einer Websuche, keine Angebote.

## Stückkosten (1 Set = Puck + Aufnahme + Riegel + 4 Dämpfer + Klemme)

| Posten | Menge | Annahme | Kosten |
|---|---|---|---|
| ASA, schwarz (Alternative PETG) | 73 g (Entwurf 2) | 21–26 €/kg (PETG 14–16 €/kg) | 1,55–1,90 € (PETG 1,05–1,15 €) |
| TPU 95A (Dämpfer) | 2 g | 18–27 €/kg | 0,05 € |
| Druckfeder, Edelstahl, Ø 4 × 12 mm | 1 | Sortiment | 0,10–0,20 € |
| M5 × 25 + Stoppmutter, A2 (Schelle) | 2 | Sortiment | 0,25–0,40 € |
| M4 × 30 Senkkopf + Scheibe DIN 9021 + Stoppmutter, A2 (Dämpfer) | 4 | Sortiment | 0,40–0,70 € |
| Gummistreifen 1 mm für die Schelle | 1 | Meterware | 0,05 € |
| 3M-VHB-Klebepad, Ø 40 mm | 1 | vorgestanzt | 0,30–0,60 € |
| Strom | 3–5 h | 0,15 kW × 0,35 €/kWh | 0,15–0,25 € |
| Fehldrucke und Verschleiß | | 10 % | 0,20 € |
| Verpackung (Tütchen, Karte, Karton) | | | 0,50–0,80 € |
| **Material gesamt** | | | **≈ 3,50–4,80 €** |
| Arbeit des Druckers | ca. 15 min | Teile entgraten, Feder einsetzen, montieren | 3–6 € nach Absprache |
| **Herstellkosten** | | | **≈ 7–10 €** |

- **Druckzeit pro Set:** 3–5 h. Schnelle Drucker der Klasse Bambu oder Prusa MK4 schaffen eher 3 h.
- **Kapazität:** Ein Drucker schafft realistisch 4–6 Sets am Tag. Beim Druck auf einer Platte werden Puck, Riegel und Klemme zusammen gedruckt.

## Verkaufspreis und Marge (Kleinunternehmer, keine USt)

| | eigener Shop / Instagram | Etsy | eBay |
|---|---|---|---|
| Preis Set | 34,90 € | 34,90 € | 34,90 € |
| Gebühren (ca.) | ~1,20 € (Zahlung) | ~4,00 € (6,5 % + Zahlung + Listung) | ~4,50 € |
| Herstellkosten | 6–10 € | 6–10 € | 6–10 € |
| **Deckungsbeitrag** | **~24–28 €** | **~21–25 €** | **~20–24 €** |

- **Versand:** separat berechnen, etwa 4–5 € für ein Päckchen bzw. Warensendung.
- **Upsell:** Ein Ersatz-Puck kostet 9,90 € bei unter 1 € Material. Man kauft ihn beim Handywechsel, für ein Zweithandy oder für eine Hülle der Partnerin bzw. des Partners. Das ist der wiederkehrende Umsatz.
- **Markt:** Quad Lock kostet etwa 66–81 £, SP Connect etwa 100 £, Peak Design etwa 96 £. Mit 30–40 € liegt das Set klar darunter.

## Puck oder eigene Hülle → Puck

| | Klebe-Puck | Eigene Hülle |
|---|---|---|
| Varianten | 1 für alle Handys | 1 pro Handymodell (Dutzende) |
| Passgenauigkeit FDM | unkritisch | Hülle muss auf 0,1 mm passen, sieht gedruckt aus |
| Halt | VHB auf glatter Hartschale: sehr hoch | hoch, aber die Hülle selbst wird zur Schwachstelle |
| Kosten / Lager | minimal | hoch |

**Wichtig:** VHB hält schlecht auf weichen Silikon- oder Lederhüllen. Deshalb gibt es optional ein Bundle mit Puck und günstiger, glatter Hartschalenhülle (Zukauf).

## Vor dem Verkauf zu erledigen

1. **Prototyp und Belastungstests:**
   - Zugtest: Puck mit 5 kg aus der Aufnahme ziehen.
   - 30 min Rütteln auf dem Motorrad bzw. mit einer Schleifmaschine als Rüttler.
   - Hitzetest: 2 h hinter der Windschutzscheibe im Sommer bei mehr als 60 °C. PETG wird dabei weich, darum ASA.
   - Sturz aus 1 m.
2. **Patentrecherche (Freedom-to-Operate):** in DPMA und Espacenet nach Quad Lock, SP Connect und Peak Design. Unser Riegel-Prinzip unterscheidet sich, das ersetzt aber keine Prüfung. Bei Verkauf in Serie sollte ein Patentanwalt drüberschauen.
3. **Produkthaftung (ProdHaftG):** Die Haftung für Personenschäden ist nicht ausschließbar. Nötig ist eine Betriebshaftpflicht mit Produkthaftpflicht.
4. **GPSR / ProdSG:**
   - Hersteller-Angaben und Warnhinweise in jedem Angebot.
   - Risikoanalyse und technische Unterlagen ablegen.
5. **Verpackungsgesetz:** LUCID-Registrierung und Systembeteiligung vor dem ersten Versand.
6. **Werbeaussagen:** „Schützt die Kamera“ nur mit Beleg (UWG). Erlaubt ist z. B. „mit Vibrationsdämpfern aus TPU“. Dazu der Hinweis zu § 23 Abs. 1a StVO (Bedienung während der Fahrt).
7. **Steuer:** Ob der Verkauf über die Carcura GbR (Kleinunternehmergrenze) oder getrennt läuft, mit dem Steuerberater klären.

## Festigkeit Entwurf 2 (Abschätzung, ersetzt keinen Test)

| Last | Abschätzung |
|---|---|
| Wind bei 130 km/h auf das Handy (0,0128 m², c_w ≈ 1,2) | ≈ 12 N |
| Schlagloch / Vibration, 20 g auf 250 g Handy + Hülle | ≈ 50 N |
| Riegel 3 mm ASA, Scherung auf halbem Umfang | ≈ 1.500–1.800 N |
| Hals Ø 16 mm, Schichthaftung ASA (vorsichtig 8 MPa) | ≈ 1.600 N |
| VHB-Pad Ø 40 mm auf glatter Hülle (Zug) | ≈ 500–700 N, bei Schälzug deutlich weniger → schwächstes Glied |
| Dämpfer | Schraube M4 durch die Tülle, Scheibe Ø 12 mm hinter Steg-Loch Ø 9,2 mm → hält auch bei gerissenem TPU |

Rechnerisch also 10-fache Sicherheit am Puck, das Klebepad ist das Limit. Pflicht vor Verkauf bleibt der echte Test (Zug, Rütteln, Hitze, Sturz).
