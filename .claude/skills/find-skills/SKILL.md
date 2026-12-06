---
name: find-skills
description: "Fremde Skills auf skills.sh suchen und bewerten, wenn der Nutzer fragt „gibt es einen Skill für …“. Installiert nie selbst: jeder Fund geht durch skill-security-auditor und die Projektregeln."
---

# Find Skills (angepasst für dieses Projekt)

Grundlage: vercel-labs/skills `find-skills` (MIT). Geändert: keine `npx skills`-Befehle, keine Installation
ohne Prüfung. Herkunft und Änderungen: `HERKUNFT.md`.

## Wann nutzen

- „Gibt es einen Skill für X?“, „such mir einen Skill für X“
- Eine Aufgabe kommt immer wieder und kein vorhandener Skill deckt sie ab

## Ablauf

1. **Erst Vorhandenes prüfen.** `ls .claude/skills` und die Skill-Liste der Sitzung durchsehen. Deckt ein
   vorhandener Skill die Aufgabe ab, keinen neuen suchen und das kurz sagen.
2. **Suchen, nur lesend.** skills.sh-Suche per API (kein npm-Paket ausführen):
   `curl -s "https://skills.sh/api/search?q=<begriff>&limit=6"`
   Felder: Quelle (`owner/repo`), Name, Installationen. Bei mehreren Treffern mit gleichem Namen
   die Quelle mit den meisten Installationen und dem bekanntesten Herausgeber bevorzugen
   und Kopien (Spiegel-Repos) als solche erkennen.
3. **Vorbewerten.** Installationen (unter 1.000 vorsichtig), Herausgeber (anthropics, vercel-labs,
   microsoft, github vertrauenswürdiger als Unbekannte), Lizenz (ohne Lizenz nicht installieren),
   Pflege (letzter Commit).
4. **Dem Nutzer vorschlagen**, mit Quelle, Installationen, Lizenz und dem Nutzen für sein Projekt.
   Kein Installationsbefehl im Vorschlag.
5. **Installieren nur nach Freigabe und nach der Prüfung aus CLAUDE.md:**
   - Repo per `git clone --depth 1` in einen leeren Prüfordner im Scratchpad, Commit festhalten.
   - `skill-security-auditor` laufen lassen, danach SKILL.md und alle Skripte vollständig lesen.
   - Achten auf Netzwerkzugriffe, nachgeladene Anweisungen, Binär-Downloads, Hooks, MCP-Konfiguration,
     eval/exec, Prompt-Injection, Zugriffe außerhalb des Skill-Ordners.
   - Kopieren nach `.claude/skills/<name>/` mit `HERKUNFT.md` (Repo, Commit, Lizenz, Datum, Änderungen)
     und Eintrag in `docs/SICHERHEITSPRUEFUNG-FREMDSKILLS.md`.
   - Skills mit US-Rechtsbezug nur mit ergänztem Abschnitt „Deutschland“.

## Nie

- `npx skills add`, `npx skills find`, `-g -y` oder ein Installationsskript ausführen.
- API-Schlüssel abfragen oder in Dateien schreiben. Schlüssel nur als Geheimnis in den
  Umgebungseinstellungen und erst nach Freigabe des Nutzers.

## Wenn nichts passt

Sagen, dass kein geeigneter Skill gefunden wurde, und die Aufgabe direkt erledigen. Kommt sie oft vor,
einen eigenen Skill vorschlagen (`anthropic-skills:skill-creator`).
