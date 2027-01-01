"""Postplan: `posten.py` zeigt das Video für jetzt (bis 17 Uhr `mittag`, danach `abend`) samt Beschreibung, `posten.py fertig <ordner> <media_id>` hakt es ab."""
import json, sys, datetime, zoneinfo, pathlib
H = pathlib.Path(__file__).parent; P = H / 'postplan.json'; plan = json.loads(P.read_text())
if sys.argv[1:2] == ['fertig']:
    e = next(e for e in plan if e['ordner'] == sys.argv[2]); e['media_id'] = sys.argv[3]
    P.write_text('[\n' + ',\n'.join(' ' + json.dumps(x, ensure_ascii=False) for x in plan) + '\n]\n')
jetzt = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')); heute = jetzt.date().isoformat(); zeit = 'mittag' if jetzt.hour < 17 else 'abend'
dran = [e for e in plan if e['tag'] == heute and e.get('zeit', 'abend') == zeit]
for e in plan:
    if not e['media_id'] and e['tag'][:2] == '20' and (e['tag'] < heute or e['tag'] == heute and zeit == 'abend' and e.get('zeit') == 'mittag'): print('VERPASST', e['tag'], e['ordner'])
if dran and dran[0]['media_id']: print('SCHON GEPOSTET', heute, zeit)
else:
    e = dran[0] if dran else None
    if not e: print('KEIN VIDEO GEPLANT', heute, zeit)
    else:
        v = H / 'vorrat' / e['video']; text = (H / e['ordner'] / 'BESCHREIBUNG.md').read_text().split('\n', 1)[1].strip()
        assert len(text) <= 2200 and text.count('#') <= 5
        print('VIDEO', v, 'vorhanden' if v.exists() else 'FEHLT'); print('COVER_MS', e['cover_ms']); print('ORDNER', e['ordner']); print('CAPTION\n' + text)
print('OFFEN', sum(1 for e in plan if not e['media_id']))
