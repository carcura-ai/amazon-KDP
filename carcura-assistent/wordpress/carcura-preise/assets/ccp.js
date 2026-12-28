/* Carcura Preise: Fahrzeuggröße für Politur- und Keramikpreise. Ohne Auswahl wird kein Preis gezeigt. */
(function () {
  var KEY = 'carcura_fahrzeug';
  var KL = [
    { id: 'k', t: 'Klein bis Mittel', s: 'z. B. Polo, Golf, A4, 3er' },
    { id: 'g', t: 'Groß', s: 'SUV, Van, großer Kombi' },
    { id: 'w', t: 'Wohnmobil & Wohnwagen', s: 'Kastenwagen, Caravan, Liner' }
  ];
  function get() { try { var v = localStorage.getItem(KEY); return /^[kgw]$/.test(v) ? v : null; } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
  function name(v) { for (var i = 0; i < KL.length; i++) if (KL[i].id === v) return KL[i].t; return ''; }

  function knoepfe(akt, onPick) {
    var w = document.createElement('div'); w.className = 'ccp-opt'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Fahrzeuggröße wählen');
    KL.forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ccp-btn'; b.setAttribute('aria-pressed', String(akt === k.id));
      b.innerHTML = '<b>' + k.t + '</b><span>' + k.s + '</span>';
      b.addEventListener('click', function () { onPick(k.id); });
      w.appendChild(b);
    });
    return w;
  }

  var dlg;
  function dialog() {
    if (dlg) return dlg;
    dlg = document.createElement('div'); dlg.className = 'ccp-dlg'; dlg.hidden = true;
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'ccp-dlg-t');
    dlg.innerHTML = '<div class="ccp-dlg__box"><button type="button" class="ccp-dlg__x" aria-label="Schließen">×</button><p class="ccp-dlg__t" id="ccp-dlg-t">Welches Fahrzeug hast du?</p><p class="ccp-dlg__s">Dann zeigen wir dir den passenden Preis.</p></div>';
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.className === 'ccp-dlg__x') zu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) zu(); });
    document.body.appendChild(dlg);
    return dlg;
  }
  var zurueck;
  function auf() {
    var d = dialog(), box = d.firstChild, alt = box.querySelector('.ccp-opt');
    if (alt) box.removeChild(alt);
    box.appendChild(knoepfe(get(), function (v) { waehle(v); zu(); }));
    zurueck = document.activeElement; d.hidden = false; box.querySelector('.ccp-btn').focus();
  }
  function zu() { if (dlg) dlg.hidden = true; if (zurueck && zurueck.focus) zurueck.focus(); }

  function waehle(v) { set(v); zeichne(); }

  // Schreibt „ab 480 €“; in der Startseiten-Preisliste (.pl) ist „ab“ klein wie in den übrigen Zeilen.
  function abPreis(el, n, mitAb) {
    el.innerHTML = '';
    var zahl = fmt(n).replace(' ', '\u00a0');
    if (!mitAb) { el.appendChild(document.createTextNode(zahl)); return; }
    if (el.closest('.pl')) {
      var ab = document.createElement('small'); ab.textContent = 'ab'; el.appendChild(ab);
      el.appendChild(document.createTextNode(zahl));
    } else {
      el.appendChild(document.createTextNode('ab\u00a0' + zahl));
    }
  }

  function zeichne() {
    var v = get();
    document.querySelectorAll('.ccp-wahl').forEach(function (el) {
      el.innerHTML = '<p class="ccp-wahl__t">Für welches Fahrzeug?</p>';
      el.appendChild(knoepfe(v, waehle));
    });
    document.querySelectorAll('.ccp-name').forEach(function (el) { el.textContent = v ? name(v) : ''; });
    document.querySelectorAll('.ccp-p').forEach(function (el) {
      var a = el.closest('a');
      if (!v) {
        // Ohne gewähltes Fahrzeug: kleinster Ab-Preis plus Hinweis; Tippen öffnet die Fahrzeugwahl.
        var basis = el.getAttribute('data-k') || el.getAttribute('data-g') || el.getAttribute('data-w');
        if (basis) { abPreis(el, basis, true); } else { el.textContent = 'auf Anfrage'; }
        var hint = document.createElement('small');
        hint.className = 'ccp-hint';
        hint.textContent = 'je nach Fahrzeuggröße';
        el.appendChild(hint);
        el.classList.add('ccp-p--offen');
        if (!el.dataset.ccpBound) {
          el.dataset.ccpBound = '1';
          (a || el).addEventListener('click', function (e) { if (!get()) { e.preventDefault(); auf(); } });
          if (!a) { el.setAttribute('role', 'button'); el.tabIndex = 0; el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !get()) { e.preventDefault(); auf(); } }); }
        }
        return;
      }
      el.classList.remove('ccp-p--offen');
      if (!a) { el.removeAttribute('role'); el.removeAttribute('tabindex'); }
      var n = el.getAttribute('data-' + v);
      if (n) { abPreis(el, n, el.hasAttribute('data-ab') || v === 'w'); } else { el.textContent = 'auf Anfrage'; }
      // Anfrage-Rechner: Summe nach Fahrzeuggröße
      var it = el.closest('.cc-rq__item'), inp = it && it.querySelector('input[data-price]');
      if (inp && inp.getAttribute('data-price') !== (n || '0')) {
        inp.setAttribute('data-price', n || '0');
        if (inp.checked) inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (a && /\/anfragen\//.test(a.getAttribute('href') || '')) {
        var h = a.getAttribute('href').replace(/([?&])fahrzeug=[^&]*&?/, '$1').replace(/[?&]$/, '');
        a.setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') + 'fahrzeug=' + encodeURIComponent(name(v)));
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zeichne); else zeichne();
})();
