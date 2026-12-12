/* Carcura Treuekarte – App (Kunde und Team). Konfiguration in window.CCTK. */
(function () {
  'use strict';
  var C = window.CCTK;
  var app = document.getElementById('app');
  var q = new URLSearchParams(location.search);
  var LS_K = 'cctk_k', LS_T = 'cctk_team';
  var istIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var istApp = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var pushGeht = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var HAKEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var GESCHENK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M2.5 9h19M12 9v11.5M12 9c-1.5-3.5-6-4-6-1.2S10 9 12 9zm0 0c1.5-3.5 6-4 6-1.2S14 9 12 9z"/></svg>';
  var TEILEN = '<svg class="ios-share" viewBox="0 0 24 24" fill="none" stroke="#e8f320" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M6 11H5v10h14V11h-1"/></svg>';

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  function api(pfad, opt) {
    opt = opt || {};
    var h = { 'Content-Type': 'application/json' };
    if (opt.team) h['X-CCTK-Team'] = ls(LS_T) || '';
    return fetch(C.api + pfad, { method: opt.body ? 'POST' : 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.message || 'Fehler'); e.code = j.code; e.status = r.status; throw e; } return j; }); });
  }

  var tt;
  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 3800); }

  function kopf(chip) {
    return '<div class="top"><div class="brand"><img src="' + C.logo + '" alt="">CARCURA</div>' + (chip ? '<span class="chip">' + chip + '</span>' : '') + '</div>';
  }
  function fuss(extra) {
    return '<div class="links">' + (extra || '') + '<a href="' + C.datenschutz + '">Datenschutz</a><a href="' + C.impressum + '">Impressum</a></div>';
  }

  function regeln() {
    return '<p class="small">So funktioniert es: Pro Auftrag ab 90 € gibt es einen Stempel. Mit ' + C.ziel + ' Stempeln bekommst du ' + C.praemie +
      ' € Gutschrift auf deine nächste Leistung ab 100 €. Die Gutschrift gilt 12 Monate, lässt sich nicht mit anderen Aktionen kombinieren und wird nicht bar ausgezahlt.</p>';
  }

  function stempelHtml(d, neu) {
    var s = '';
    for (var i = 0; i < d.ziel; i++) {
      var on = i < d.stempel;
      var cls = 'st' + (on ? ' on' : '') + (on && neu && i === d.stempel - 1 ? ' neu' : '') + (!on && i === d.ziel - 1 ? ' ziel' : '');
      s += '<div class="' + cls + '">' + (on ? (i < (d.geschenk || 0) ? GESCHENK : HAKEN) : (i === d.ziel - 1 ? d.praemie + '€' : i + 1)) + '</div>';
    }
    return s;
  }

  function fortschritt(d) {
    if (d.bereit) return '<div class="reward">' + d.praemie + ' € Gutschrift ist bereit<span>Zeig die Karte bei deinem nächsten Termin, wir ziehen die ' + d.praemie + ' € direkt ab.</span></div>';
    var rest = d.ziel - d.stempel;
    return '<p class="progress"><strong>' + d.stempel + ' von ' + d.ziel + '</strong> Stempeln · noch ' + rest + ' bis zu ' + d.praemie + ' €</p>';
  }

  function karteHtml(d, neu) {
    return '<div class="card"><div class="card-head"><div><small>Treuekarte</small><b class="name" data-name></b></div><div class="seit">seit ' + d.seit +
      (d.runden ? '<br>' + d.runden + '× eingelöst' : '') + '</div></div><div class="stamps">' + stempelHtml(d, neu) + '</div>' + fortschritt(d) + '</div>';
  }

  function qrZeichnen(el, text) {
    var qr = qrcode(0, 'M'); qr.addData(text); qr.make();
    var n = qr.getModuleCount(), px = 6, cv = document.createElement('canvas');
    cv.width = cv.height = n * px; var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#09090a';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect(c * px, r * px, px, px);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'QR-Code deiner Karte');
    el.appendChild(cv);
  }

  /* ---------------- Kunde ---------------- */

  function anmelden(fehler) {
    app.innerHTML = kopf('Treuekarte') +
      '<h1>Sammeln. <span>' + C.praemie + ' € sparen.</span></h1>' +
      (C.aktion ? '<div class="reward" style="margin:0 0 16px">🎁 ' + C.aktion.stempel + ' Stempel geschenkt<span>Hol dir jetzt deine Karte, die Stempel sind sofort drauf.</span></div>' : '') +
      '<p class="lead">Deine digitale Stempelkarte, ohne App und ohne Konto. Bei jedem Termin gibt es einen Stempel, bei ' + C.ziel + ' Stempeln ' + C.praemie + ' € auf deine nächste Leistung.</p>' +
      '<form class="box" id="f" novalidate><label for="n">Dein Vorname</label><input id="n" type="text" autocomplete="given-name" maxlength="40" required placeholder="z. B. Max">' +
      '<button class="btn" type="submit">Karte holen</button>' + (fehler ? '<p class="small" style="color:#ffb4a8">' + fehler + '</p>' : '') + regeln() + '</form>' + fuss();
    var f = document.getElementById('f');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('n').value.trim();
      if (!name) { toast('Bitte gib deinen Vornamen ein.'); return; }
      f.querySelector('button').disabled = true;
      api('karte', { body: { name: name, aktion: C.aktion ? C.aktion.code : '' } }).then(function (j) {
        ls(LS_K, j.token);
        location.replace(C.basis + '?k=' + j.token + '&neu=1');
      }).catch(function (e) { anmelden(e.message); });
    });
  }

  function pushBox(d, k) {
    if (d.push && pushGeht && Notification.permission === 'granted') {
      return '<div class="box"><h2><span class="ok">✓</span> Erinnerungen sind aktiv</h2><p>Du bekommst eine Mitteilung bei jedem Stempel und wenn es Zeit für die nächste Pflege ist.</p>' +
        '<button class="btn dark" id="aus">Erinnerungen ausschalten</button></div>';
    }
    if (istIOS && !istApp) {
      return '<div class="box"><h2>Erinnerungen auf dem Sperrbildschirm</h2><p>Auf dem iPhone geht das in zwei Schritten, danach läuft alles von allein:</p>' +
        '<ol class="steps"><li><span>Unten in Safari auf ' + TEILEN + ' <b>Teilen</b> tippen.</span></li><li><span><b>Zum Home-Bildschirm</b> wählen und „Hinzufügen“ tippen.</span></li>' +
        '<li><span>Die neue <b>Carcura</b>-App öffnen und dort „Erinnerungen aktivieren“ tippen.</span></li></ol>' +
        '<p class="small">Funktioniert ab iOS 16.4 in Safari. Deine Karte ist im App-Symbol schon gespeichert.</p></div>';
    }
    if (!pushGeht) {
      return '<div class="box"><h2>Erinnerungen</h2><p>Dein Browser kann leider keine Mitteilungen anzeigen. Öffne die Karte in Chrome (Android) oder Safari (iPhone), wenn du erinnert werden möchtest.</p></div>';
    }
    if (Notification.permission === 'denied') {
      return '<div class="box"><h2>Erinnerungen blockiert</h2><p>Du hast Mitteilungen für diese Seite abgelehnt. Du kannst sie in den Einstellungen deines Handys für Carcura wieder erlauben.</p></div>';
    }
    return '<div class="box"><h2>Nie wieder Stempel vergessen</h2><p>Wir melden uns auf deinem Sperrbildschirm, wenn ein Stempel dazukommt und wenn dein Auto wieder Pflege braucht. Höchstens ein paar Mal im Jahr.</p>' +
      '<button class="btn" id="an">Erinnerungen aktivieren</button>' +
      '<p class="small">Mit dem Tippen willigst du ein, dass Carcura dir Mitteilungen zu deiner Treuekarte und Pflege-Erinnerungen auf dieses Gerät schickt. Abbestellen kannst du jederzeit hier in der Karte. Mehr in der <a href="' + C.datenschutz + '">Datenschutzerklärung</a>.</p></div>';
  }

  var swReg = null;
  function swStart() {
    if (!pushGeht) return Promise.resolve(null);
    return navigator.serviceWorker.register('/treuekarte-sw.js', { scope: '/treuekarte/' }).then(function (r) { swReg = r; return r; }).catch(function () { return null; });
  }

  function b64ToU8(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a;
  }

  function aktivieren(k, btn) {
    btn.disabled = true;
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { toast('Ohne Erlaubnis können wir dich nicht erinnern.'); return zeigeKarte(k); }
      return (swReg ? Promise.resolve(swReg) : swStart()).then(function () { return navigator.serviceWorker.ready; })
        .then(function (reg) { return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(C.vapid) }); }); })
        .then(function (sub) { return api('karte/' + k + '/push', { body: { sub: sub.toJSON() } }); })
        .then(function (j) { toast(j.test === 'gesendet' ? 'Aktiv! Schau auf deinen Sperrbildschirm.' : 'Erinnerungen gespeichert.'); zeigeKarte(k); });
    }).catch(function (e) { btn.disabled = false; toast('Hat nicht geklappt: ' + e.message); });
  }

  var letzterStand = null, timer = null, letzterGezeigt = false;
  function zeigeKarte(k, neuAngelegt) {
    return api('karte/' + k).then(function (d) {
      var neu = letzterStand !== null && d.stempel > letzterStand;
      letzterStand = d.stempel;
      app.innerHTML = kopf(neuAngelegt ? 'Neu' : '') + karteHtml(d, neu) +
        '<div class="box qr"><div id="qr"></div><div><h2>Beim Termin zeigen</h2><p>Wir scannen den Code und stempeln. Deine Karte aktualisiert sich von selbst.</p></div></div>' +
        pushBox(d, k) + '<div class="box">' + regeln().replace('class="small"', 'class="small" style="margin:0"') + '</div>' +
        fuss('<button id="del" type="button">Karte löschen</button>');
      app.querySelector('[data-name]').textContent = d.name;
      qrZeichnen(document.getElementById('qr'), C.basis + '?s=' + k);
      var an = document.getElementById('an'); if (an) an.addEventListener('click', function () { aktivieren(k, an); });
      var aus = document.getElementById('aus'); if (aus) aus.addEventListener('click', function () {
        api('karte/' + k + '/push-aus', { body: {} }).then(function () {
          if (swReg) swReg.pushManager.getSubscription().then(function (s) { if (s) s.unsubscribe(); });
          toast('Erinnerungen ausgeschaltet.'); zeigeKarte(k);
        });
      });
      document.getElementById('del').addEventListener('click', function () {
        if (!confirm('Karte wirklich löschen? Deine Stempel gehen verloren.')) return;
        api('karte/' + k + '/loeschen', { body: {} }).then(function () { ls(LS_K, null); location.replace(C.basis); });
      });
      if (neuAngelegt && d.geschenk && !letzterGezeigt) { letzterGezeigt = true; toast('🎁 ' + d.geschenk + ' Stempel geschenkt! Noch ' + (d.ziel - d.stempel) + ' bis zu ' + d.praemie + ' €.'); }
      if (neu) toast(d.bereit ? 'Karte voll – ' + d.praemie + ' € sind bereit!' : 'Neuer Stempel! ' + d.stempel + ' von ' + d.ziel + '.');
    }).catch(function (e) {
      if (e.status === 404) { ls(LS_K, null); anmelden('Diese Karte gibt es nicht mehr. Hol dir einfach eine neue.'); }
      else app.innerHTML = kopf() + '<div class="box"><h2>Keine Verbindung</h2><p>Bitte prüfe dein Internet und lade neu.</p></div>';
    });
  }

  function kunde(k) {
    ls(LS_K, k);
    swStart();
    zeigeKarte(k, q.get('neu') === '1');
    clearInterval(timer);
    timer = setInterval(function () { if (!document.hidden) zeigeKarte(k); }, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) zeigeKarte(k); });
  }

  /* ---------------- Team ---------------- */

  function teamLogin(weiter) {
    app.innerHTML = kopf('Team') + '<h1>Team-<span>Zugang</span></h1><p class="lead">Einmal anmelden, dann bleibt dieses Handy 180 Tage freigeschaltet.</p>' +
      '<form class="box" id="f"><label for="p">Team-PIN</label><input id="p" type="password" inputmode="numeric" autocomplete="current-password" required>' +
      '<button class="btn" type="submit">Anmelden</button></form>' + fuss();
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      api('team/login', { body: { pin: document.getElementById('p').value } }).then(function (j) { ls(LS_T, j.team); weiter(); })
        .catch(function (er) { toast(er.message); });
    });
  }

  function pushMeldung(p) {
    return { gesendet: 'Mitteilung ist raus.', kein_abo: 'Kunde hat keine Erinnerungen aktiviert.', abgelaufen: 'Abo abgelaufen, Kunde muss Erinnerungen neu aktivieren.', fehler: 'Mitteilung fehlgeschlagen.' }[p] || '';
  }

  function teamKarte(t) {
    api('karte/' + t).then(function (d) {
      app.innerHTML = kopf('Team') + karteHtml(d, false) +
        '<button class="btn" id="st"' + (d.bereit ? ' disabled' : '') + '>Stempel geben (+1)</button>' +
        '<button class="btn ghost" id="ein"' + (d.bereit ? '' : ' disabled') + '>' + d.praemie + ' € einlösen</button>' +
        '<div class="grid2"><button class="btn dark" id="tm">Test-Mitteilung</button><button class="btn dark" id="te">Erinnerung testen</button></div>' +
        '<p class="small">Mitteilungen: ' + (d.push ? '<span class="ok">aktiv</span>' : 'nicht aktiviert') + '</p>' +
        fuss('<a href="' + C.basis + '?team=1">Alle Karten</a>');
      app.querySelector('[data-name]').textContent = d.name;
      function stempeln(force) {
        api('team/stempel', { team: true, body: { t: t, force: force ? 1 : 0 } }).then(function (j) { toast('Gestempelt. ' + pushMeldung(j.push)); teamKarte(t); })
          .catch(function (e) {
            if (e.code === 'heute' && confirm('Heute wurde schon gestempelt. Trotzdem noch einen Stempel geben?')) return stempeln(true);
            if (e.status === 401 || e.status === 403) { ls(LS_T, null); return teamLogin(function () { teamKarte(t); }); }
            toast(e.message);
          });
      }
      document.getElementById('st').addEventListener('click', function () { stempeln(false); });
      document.getElementById('ein').addEventListener('click', function () {
        if (!confirm(d.praemie + ' € jetzt einlösen? Die Karte startet danach neu.')) return;
        api('team/einloesen', { team: true, body: { t: t } }).then(function (j) { toast('Eingelöst. ' + pushMeldung(j.push)); teamKarte(t); }).catch(function (e) { toast(e.message); });
      });
      document.getElementById('tm').addEventListener('click', function () { api('team/test', { team: true, body: { t: t } }).then(function (j) { toast(pushMeldung(j.push)); }).catch(function (e) { toast(e.message); }); });
      document.getElementById('te').addEventListener('click', function () { api('team/test', { team: true, body: { t: t, art: 'erinnerung' } }).then(function (j) { toast(pushMeldung(j.push)); }).catch(function (e) { toast(e.message); }); });
    }).catch(function (e) { app.innerHTML = kopf('Team') + '<div class="box"><h2>Karte nicht gefunden</h2><p>' + e.message + '</p></div>' + fuss('<a href="' + C.basis + '?team=1">Alle Karten</a>'); });
  }

  function teamListe() {
    api('team/karten', { team: true }).then(function (liste) {
      app.innerHTML = kopf('Team') + '<h1>Alle <span>Karten</span></h1><p class="lead">' + liste.length + (liste.length === 1 ? ' Karte' : ' Karten') + '. Tippen zum Stempeln.</p>' +
        '<div class="box" style="padding:6px 14px"><input id="such" type="text" placeholder="Name suchen" style="margin:10px 0"><div id="l"></div></div>' +
        fuss('<button id="ab" type="button">Team abmelden</button>');
      var l = document.getElementById('l');
      function zeichne(f) {
        l.innerHTML = '';
        liste.filter(function (d) { return !f || d.name.toLowerCase().indexOf(f) !== -1; }).forEach(function (d) {
          var row = document.createElement('div'); row.className = 'team-row';
          var b = document.createElement('b'); b.textContent = d.name;
          var s = document.createElement('span'); s.textContent = d.stempel + '/' + d.ziel + (d.bereit ? ' · Prämie!' : '') + (d.push ? ' · 🔔' : '');
          row.appendChild(b); row.appendChild(s);
          row.addEventListener('click', function () { location.href = C.basis + '?s=' + d.token; });
          l.appendChild(row);
        });
        if (!l.children.length) l.innerHTML = '<p class="small" style="padding:8px 0 14px">Noch keine Karten.</p>';
      }
      zeichne('');
      document.getElementById('such').addEventListener('input', function (e) { zeichne(e.target.value.trim().toLowerCase()); });
      document.getElementById('ab').addEventListener('click', function () { ls(LS_T, null); location.replace(C.basis); });
    }).catch(function (e) {
      if (e.status === 401 || e.status === 403) { ls(LS_T, null); return teamLogin(teamListe); }
      toast(e.message);
    });
  }

  /* ---------------- Start ---------------- */

  var k = q.get('k'), s = q.get('s');
  var gueltig = function (x) { return x && /^[a-f0-9]{32}$/.test(x); };
  if (gueltig(s)) { ls(LS_T) ? teamKarte(s) : teamLogin(function () { teamKarte(s); }); }
  else if (q.get('team') === '1') { ls(LS_T) ? teamListe() : teamLogin(teamListe); }
  else if (gueltig(k)) { kunde(k); }
  else if (gueltig(ls(LS_K))) { location.replace(C.basis + '?k=' + ls(LS_K)); }
  else { anmelden(); }
})();
