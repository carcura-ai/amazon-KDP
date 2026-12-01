/**
 * Demo-Tourenplaner – Speicher in einer Google-Tabelle.
 * Einrichtung: siehe LIESMICH.md (Tabelle anlegen → Erweiterungen → Apps Script →
 * diesen Code einfügen → PIN ändern → Bereitstellen als Web-App, Zugriff „Jeder“).
 */
const PIN = 'HIER-EURE-PIN';  // ändern: mindestens 8 Zeichen, Buchstaben und Zahlen
const COLS = ['id', 'kid', 'plz', 'ort', 'bl', 'lat', 'lon', 'art', 'notiz', 'erstellt'];

function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { /* leer lassen */ }
  return antwort(verarbeite(p));
}

function doGet() {
  return antwort({ ok: false, err: 'post' });
}

function verarbeite(p) {
  if (PIN === 'HIER-EURE-PIN' || PIN.length < 8) return { ok: false, err: 'setup' };
  if (String(p.pin || '') !== PIN) {
    Utilities.sleep(1500); // bremst Rateversuche
    return { ok: false, err: 'pin' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = blatt();
    const props = PropertiesService.getScriptProperties();
    if (p.action === 'save' && p.item) speichern(sh, p.item);
    if (p.action === 'delete' && p.id) loeschen(sh, String(p.id));
    if (p.action === 'settings' && p.settings) props.setProperty('SETTINGS', JSON.stringify(p.settings));
    const s = props.getProperty('SETTINGS');
    return { ok: true, items: lesen(sh), settings: s ? JSON.parse(s) : null };
  } finally {
    lock.releaseLock();
  }
}

function blatt() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Kunden');
  if (!sh) {
    sh = ss.insertSheet('Kunden');
    sh.getRange('A:J').setNumberFormat('@'); // alles als Text: führende Nullen bleiben erhalten
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function lesen(sh) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COLS.length).getDisplayValues()
    .filter(r => r[0])
    .map(r => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
}

function zeile(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  const ids = sh.getRange(2, 1, n, 1).getDisplayValues();
  for (let i = 0; i < n; i++) if (ids[i][0] === id) return i + 2;
  return -1;
}

function speichern(sh, it) {
  const row = COLS.map(c => String(it[c] == null ? '' : it[c])
    .slice(0, c === 'notiz' ? 500 : 100)
    .replace(/^[=+\-@]/, ' $&')); // keine Formeln aus Eingaben
  if (!row[0].trim()) return;
  const z = zeile(sh, row[0]);
  if (z > 0) sh.getRange(z, 1, 1, COLS.length).setValues([row]);
  else sh.appendRow(row);
}

function loeschen(sh, id) {
  const z = zeile(sh, id);
  if (z > 0) sh.deleteRow(z);
}

function antwort(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
