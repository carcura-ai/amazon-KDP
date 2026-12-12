# Carcura Treuekarte (Plugin `carcura-treuekarte` 1.0.0, 12.12.2026)

Quelle: `carcura-assistent/wordpress/carcura-treuekarte/` (ZIP daneben). Status: **Test mit Alex und Richy**, noch nicht beworben.

## Links
- Kunde: https://carcura.info/treuekarte/ (QR-Code: `Carcura-Treuekarte-QR.png`, Datei nicht im Repo)
- Team-Liste: https://carcura.info/treuekarte/?team=1 (Team-PIN, steht nur im Chat, nie im Repo)
- Team-Stempel: QR-Code auf der Kundenkarte scannen → `/treuekarte/?s=TOKEN`
- Backend: wp-admin → „Treuekarten“

## Regeln (Annahme vom 12.12.2026, vor Start von Alex bestätigen)
- 1 Stempel je Auftrag ab 90 €, höchstens 1 pro Tag (Team kann bestätigen und überschreiben).
- 5 Stempel = 50 € Gutschrift auf die nächste Leistung ab 100 €, 12 Monate gültig, nicht kombinierbar, keine Barauszahlung.
- Werte stehen als Konstanten oben im Plugin (CCTK_ZIEL, CCTK_PRAEMIE, CCTK_ERINNERUNG_TAGE).

## Mitteilungen (Web-Push, keine Fremdanbieter-App)
- Android/Chrome: „Erinnerungen aktivieren“ direkt auf der Seite.
- iPhone: ab iOS 16.4, nur nach „Teilen → Zum Home-Bildschirm“ und Öffnen der Carcura-App. Das verlangt Apple, ohne Apple-Wallet-Konto geht es nicht anders.
- Automatisch: Bestätigung beim Aktivieren, Mitteilung bei jedem Stempel, bei voller Karte, bei Einlösung, Pflege-Erinnerung nach 42 Tagen ohne Stempel (täglicher WP-Cron 17 Uhr, höchstens alle 42 Tage).
- Einwilligung wird mit Zeit und Textversion an der Karte gespeichert (`_cctk_einwilligung`), Widerruf mit `_cctk_widerruf`.

## Gespeicherte Daten
Vorname, Stempel-Daten, Einlösungen, Push-Abo (Adresse des Push-Dienstes von Apple/Google/Mozilla + Schlüssel), Einwilligung. Kein Telefon, keine E-Mail, keine Cookies; das Handy merkt sich nur den Kartenschlüssel (localStorage, technisch notwendig nach § 25 Abs. 2 Nr. 2 TDDDG). Kunde kann die Karte selbst löschen.

## Vor öffentlichem Start: Abschnitt für die Datenschutzerklärung (Entwurf, bitte prüfen lassen)

> **Digitale Treuekarte**
> Wenn du unter carcura.info/treuekarte eine Treuekarte anlegst, speichern wir deinen Vornamen, die Daten deiner Stempel und Prämien-Einlösungen sowie einen zufälligen Kartenschlüssel. Der Schlüssel wird zusätzlich im Speicher deines Browsers abgelegt, damit du deine Karte wiederfindest. Rechtsgrundlage ist die Durchführung des Treueprogramms (Art. 6 Abs. 1 lit. b DSGVO).
> Aktivierst du Erinnerungen, speichern wir das Mitteilungs-Abo deines Geräts. Die Mitteilungen werden über den Push-Dienst des Herstellers deines Browsers zugestellt (Apple, Google oder Mozilla); dabei kann eine Übermittlung in die USA stattfinden. Wir schicken dir Mitteilungen zu Stempeln und Prämien sowie Pflege-Erinnerungen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du jederzeit in der Karte („Erinnerungen ausschalten“) oder in den Einstellungen deines Geräts widerrufen kannst.
> Du kannst deine Karte jederzeit selbst löschen („Karte löschen“). Karten ohne Stempel seit 24 Monaten löschen wir.

Die 24-Monats-Löschung läuft im täglichen Cron mit.

## Aktion Social Media (ab 1.1.0, live geprüft 12.12.2026)
- carcura.info/karte → /treuekarte/?aktion=social (Rank Math, Weiterleitung 6): neue Karten starten mit 2 Geschenk-Stempeln (Symbol Geschenk), bis 28.02.2027.
- Geschenk-Stempel zählen nicht für die Sperre „1 Stempel pro Tag“; der erste echte Stempel geht sofort.
- Aktion ändern/verlängern: Konstante CCTK_AKTIONEN im Plugin.

## Datenschutzerklärung (live seit 12.12.2026, Seite 122)
Abschnitt „Digitale Treuekarte“ (#treuekarte) in Abschnitt 07 ergänzt. Gleichzeitig aktualisiert: Telegram-Benachrichtigung (Lead-Alarm),
Google Consent Mode v2 (Tag lädt vor Einwilligung), Meta-Anzeigen/Lead-Formulare, KI-Assistent (Anthropic), Empfänger (Lexware, Flatpay, Telegram, Anthropic), Stand 12.12.2026.
Offen (Alex entscheidet): Google-Tag erst nach Einwilligung laden, AVV-Prüfung (Anthropic-Tarif, Hoster, Lexware, Flatpay), Telegram-Meldung auf Minimum kürzen.
