/* Carcura 2027 – Prototyp-Skript (ohne Bibliotheken). Alles funktioniert auch ohne JS lesbar. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });

  /* ---------- Hero: Prüflicht + Wort für Wort (einmalig) ---------- */
  const start = () => {
    $$('.light').forEach((el) => { el.style.setProperty('--h', el.offsetHeight + 'px'); el.classList.add('is-lit'); });
    $$('.words').forEach((el) => el.classList.add('is-in'));
  };
  if (document.readyState === 'complete') requestAnimationFrame(start); else addEventListener('load', () => requestAnimationFrame(start));
  // Sicherheitsnetz: nie Inhalt verstecken, falls Bilder langsam laden
  setTimeout(start, 1800);

  /* ---------- Menü (Sheet) ---------- */
  const sheet = $('#menu');
  const openBtn = $('.menu-btn');
  let lastFocus = null;
  const setSheet = (open) => {
    if (!sheet) return;
    sheet.dataset.open = String(open);
    sheet.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { lastFocus = document.activeElement; setTimeout(() => $('.sheet__close', sheet)?.focus(), 50); }
    else lastFocus?.focus();
  };
  openBtn?.addEventListener('click', () => setSheet(true));
  $$('[data-close-menu]').forEach((b) => b.addEventListener('click', () => setSheet(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet?.dataset.open === 'true') setSheet(false);
    if (e.key === 'Tab' && sheet?.dataset.open === 'true') {
      const f = $$('a, button', $('.sheet__panel', sheet)); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Fahrzeugklasse ---------- */
  const KEY = 'carcura-klasse-2027';
  const LABEL = { km: 'Klein bis Mittel', gr: 'Groß (SUV, Van)', wm: 'Wohnmobil' };
  const LEN = { 1: 'bis 7,5 m', 2: 'über 7,5 m' };
  const fromUrl = () => {
    const p = new URLSearchParams(location.search); const k = p.get('klasse');
    const map = { klein: 'km', mittel: 'km', gross: 'gr', groß: 'gr', wohnmobil: 'wm' };
    if (!map[k]) return null;
    return { k: map[k], l: ['1', '2'].includes(p.get('laenge')) ? p.get('laenge') : '1' };
  };
  let state = fromUrl();
  try { state = state || JSON.parse(localStorage.getItem(KEY)); } catch (_) { /* privat */ }
  state = state && LABEL[state.k] ? state : { k: 'km', l: '1' };
  if (!LEN[state.l]) state = { ...state, l: '2' };
  if (document.body.dataset.forceK) state = { ...state, k: document.body.dataset.forceK };

  const valueFor = (el) => {
    if (state.k === 'wm') { const v = (el.dataset.wm || '').split('|'); return v.length > 1 ? v[+state.l - 1] : v[0]; }
    return el.dataset[state.k] ?? el.dataset.km;
  };
  const show = (el, v, animate) => {
    const isNum = /^\d+$/.test(v);
    const txt = isNum ? eur.format(+v) + ' €' : (v || 'nach Fotos');
    const ab = el.closest('.price')?.querySelector('small');
    if (ab) ab.hidden = !isNum;
    if (el.textContent === txt) return;
    if (!animate || reduce) { el.textContent = txt; return; }
    el.classList.remove('roll-in'); el.classList.add('roll-out');
    setTimeout(() => {
      el.textContent = txt; el.classList.remove('roll-out'); el.classList.add('roll-in');
      el.addEventListener('animationend', () => el.classList.remove('roll-in'), { once: true });
    }, 140);
  };
  const moveThumb = (seg) => {
    const on = $('button[aria-pressed="true"]', seg); const t = $('.seg__thumb', seg);
    if (!on || !t) return;
    t.style.width = on.offsetWidth + 'px'; t.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  const apply = (animate) => {
    $$('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === state.k)));
    $$('[data-l]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === state.l)));
    $$('.seg--sub').forEach((s) => { s.hidden = state.k !== 'wm'; });
    $$('.seg').forEach(moveThumb);
    $$('.price__val[data-km], .price__val[data-wm]').forEach((el) => show(el, valueFor(el), animate));
    $$('[data-klasse-hint]').forEach((el) => { el.textContent = 'Gewählt: ' + LABEL[state.k] + (state.k === 'wm' ? ', ' + LEN[state.l] : '') + '. Gilt auf allen Seiten.'; });
    $$('[data-col]').forEach((c) => c.classList.toggle('is-sel', state.k === 'wm' && c.dataset.col === state.l));
    $$('[data-only]').forEach((el) => { el.hidden = !el.dataset.only.split(' ').includes(state.k); });
  };
  $$('[data-k]').forEach((b) => b.addEventListener('click', () => { state = { ...state, k: b.dataset.k }; save(); apply(true); }));
  $$('[data-l]').forEach((b) => b.addEventListener('click', () => { state = { ...state, l: b.dataset.l }; save(); apply(true); }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* privat */ } };
  apply(false);
  addEventListener('resize', () => $$('.seg').forEach(moveThumb), { passive: true });
  document.fonts?.ready.then(() => $$('.seg').forEach(moveThumb));

  /* ---------- Vorher / Nachher ---------- */
  $$('.ba').forEach((ba) => {
    const r = $('input[type="range"]', ba);
    const set = () => { ba.style.setProperty('--pos', r.value + '%'); r.setAttribute('aria-valuetext', `${r.value} Prozent Nachher sichtbar`); };
    r.addEventListener('input', set); set();
  });

  /* ---------- Galerie-Filter ---------- */
  $$('[data-filters]').forEach((bar) => {
    const list = $(bar.dataset.filters);
    const status = $('[data-filter-status]');
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', bar).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      let n = 0;
      $$('li', list).forEach((li) => { const hit = b.dataset.f === 'alle' || li.dataset.cat.split(' ').includes(b.dataset.f); li.hidden = !hit; if (hit) n++; });
      if (status) status.textContent = `${n} Ergebnisse: ${b.textContent.replace(/\d+/g, '').trim()}`;
    });
  });

  /* ---------- Formulare (Prototyp: es wird nichts gesendet) ---------- */
  $$('form[data-proto]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      $$('[data-req]', f).forEach((field) => {
        const inp = $('input, select, textarea', field); const msg = $('.err', field);
        const bad = !inp.value.trim();
        field.dataset.invalid = String(bad); inp.setAttribute('aria-invalid', String(bad));
        msg.textContent = bad ? field.dataset.req : '';
        if (bad && !firstBad) firstBad = inp;
      });
      if (firstBad) { firstBad.focus(); return; }
      const done = $('.form-done', f.parentElement);
      done.hidden = false; done.focus();
    });
  });
})();
