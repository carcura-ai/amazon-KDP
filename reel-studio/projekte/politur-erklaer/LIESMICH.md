# Politur erklärt: „Spinnennetz im Lack“ (Reel, 9:16)

Eigene deutsche Fassung nach dem Format eines US-Erklärvideos (Taschenlampen-Test → Lackschichten → Waschkratzer → einstufige Politur → Fingernagel-Test → Angebot).
Text, Grafik, Musik und Ton sind selbst gemacht, nichts aus dem Vorbild übernommen. Farben und Logo von Carcura (`brand/`).

## Ablauf

1. `<qwen-venv>/bin/python stimme.py erzeugen 2` → `kandidaten/` (Stimme „Kumpel“, Satz für Satz)
2. `<qwen-venv>/bin/python stimme.py waehlen` → `stimme.wav`, `woerter.json` (beste Fassung je Satz per Spracherkennung)
3. `<qwen-venv>/bin/python ton.py` → `ton.wav` (Musik, Geräusche, -14 LUFS)
4. `node render.js .` → `video.mp4`; Probebilder: `node render.js . standbilder 3 20 45`

Der Qwen-venv liegt im Scratchpad (torch CPU + torchaudio CPU von download.pytorch.org, `qwen-tts==0.1.1`, `faster-whisper`, `scipy`).
Referenzstimme: `../keramik-story/ausgabe/stimmproben/ref_kumpel.wav` (aus `probe-kumpel.m4a` umgewandelt).

Stand 06.12.: Video 79,7 s, -14,5 LUFS. Zeile 7 („dein Spinnennetz“) und 14 („Carcura“) wurden nachgesprochen (`stimme.py erzeugen 5 7,14`) und von Hand gewählt (07_2, 14_3); verworfene Fassungen liegen in `kandidaten/aussortiert/`.

## Inhalt und Belege

- Klarlack „etwa 40 bis 50 Mikrometer“, Papier „ungefähr 100“: übliche Richtwerte für Serienlack und Druckerpapier, deshalb mit „etwa“.
- Einstufige Politur „etwa 1 bis 3 Mikrometer“: übliche Angabe im Fachhandel, deshalb mit „etwa“.
- Fingernagel-Test als Faustregel („meist“), keine Garantie.
- Kein Schichtdickenmessgerät behauptet (nicht belegt, dass Carcura eins hat). Bei älteren Autos nur „besonders vorsichtig“.
- Preis: Politur 1-stufig ab 349 € inkl. Wäsche und Kneten (`brand/MARKE.md`). Kein Festpreis, Angebot nach Fotos.
- Querschnitt mit Hinweis „Vereinfachte Darstellung, nicht maßstabsgetreu“.
- Stimme ist KI: beim Posten KI-Kennzeichnung setzen (Instagram „KI-Info“, TikTok „KI-generiert“).

## Posten

WhatsApp-Link: https://wa.me/491706669516?text=Hallo%20Carcura%2C%20ich%20komme%20vom%20Politur-Video

Beschreibung:

> Taschenlampe an, und auf dem Lack sind lauter feine Kringel? Das sind Waschkratzer im Klarlack. Im Video siehst du, wie sie entstehen und wie eine einstufige Politur sie rausholt.
>
> Einstufige Politur bei uns in Walterschen: ab 349 €, Handwäsche und Kneten inklusive. Schick uns zwei, drei Fotos per WhatsApp, dann sagen wir dir ehrlich, was geht.
>
> #autopolitur #lackpflege #fahrzeugaufbereitung #westerwald #altenkirchen #swirls #carcura
