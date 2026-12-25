"""Postplan: `posten.py` zeigt das heutige Video samt Beschreibung, `posten.py fertig <ordner> <media_id>` hakt es ab."""
import json, sys, datetime, zoneinfo, pathlib
H = pathlib.Path(__file__).parent; P = H / 'postplan.json'; plan = json.loads(P.read_text())
if sys.argv[1:2] == ['fertig']:
    e = next(e for e in plan if e['ordner'] == sys.argv[2]); e['media_id'] = sys.argv[3]
    P.write_text('[\n' + ',\n'.join(' ' + json.dumps(x, ensure_ascii=False) for x in plan) + '\n]\n')
heute = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).date().isoformat()
if any(e['tag'] == heute and e['media_id'] for e in plan): print('HEUTE SCHON GEPOSTET')
else:
    e = next((e for e in plan if e['tag'] == heute), None)
    if not e: print('KEIN VIDEO FÜR HEUTE GEPLANT')
    else:
        v = H / 'vorrat' / e['video']; text = (H / e['ordner'] / 'BESCHREIBUNG.md').read_text().split('\n', 1)[1].strip()
        assert len(text) <= 2200 and text.count('#') <= 5
        print('VIDEO', v, 'vorhanden' if v.exists() else 'FEHLT'); print('COVER_MS', e['cover_ms']); print('ORDNER', e['ordner']); print('CAPTION\n' + text)
print('OFFEN', sum(1 for e in plan if not e['media_id']))
