// Carcura – nächste Autos. Liest den Abo-Kalender (nur Einträge „Carcura: Auftrag – …“, dort ohne Namen und Kennzeichen).
const FEED = "https://carcura.info/kalender-1d9dad6f1b082a1f.ics", ZONE = "Europe/Berlin", EVERY = 60, HOUR = 3600000;
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const { ground, well, ink, gray, muted, t, second, round, root: base } = system({ ground: { light: "#16181D", dark: "#0F1114" }, well: { light: "#272B34", dark: "#1D2027" },
  ink: "#F4F5F7", gray: "#F4F5F7B8", muted: "#F4F5F79E", accent: "#E8F320" });
const GELB = "#E8F320", DUNKEL = "#16181D";

// Ortszeit Berlin → Zeitpunkt (ms), auch über die Zeitumstellung
const berlin = (y, mo, d, h, mi) => { const guess = Date.UTC(y, mo - 1, d, h, mi), p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: ZONE, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(guess))) p[type] = +value;
  return guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - guess); };
const when = line => { if (!line) return NaN; const v = line.slice(line.lastIndexOf(":") + 1).trim(), m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{0,2}(Z?))?$/);
  if (!m) return NaN; const [, y, mo, d, h = "00", mi = "00", z] = m;
  return z ? Date.UTC(+y, +mo - 1, +d, +h, +mi) : berlin(+y, +mo, +d, +h, +mi); };
const field = (block, name) => (block.match(new RegExp("^" + name + "[;:][^\\n]*", "m")) || [""])[0];
const text = line => line.slice(line.indexOf(":") + 1).replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
const parse = ics => ics.replace(/\r/g, "").replace(/\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1).map(b => b.split("END:VEVENT")[0]).map(b => {
  const sum = text(field(b, "SUMMARY")), a = when(field(b, "DTSTART")), end = when(field(b, "DTEND"));
  if (!/^Carcura: Auftrag/.test(sum) || isNaN(a)) return null;
  const rest = sum.replace(/^Carcura: Auftrag\s*[–-]\s*/, "").replace(/\s*[–-]\s*$/, "").replace(/\s*\([^)]*\)?\s*$/, ""), cut = rest.indexOf(", ");
  const kurz = x => x.replace(/Innen- und Außenreinigung/g, "Innen + außen").replace(/Fahrzeug (vom )?Autohändler/g, "Händlerauto").replace(/Fahrzeuge/g, "Autos").replace(/Fahrzeug/g, "Auto").replace(/\s*\(vor Ort\)/g, "");
  return { car: kurz(cut > 0 ? rest.slice(0, cut) : rest), job: kurz(cut > 0 ? rest.slice(cut + 2) : ""), a, b: isNaN(end) || end <= a ? a + HOUR : end, allDay: !/T\d/.test(field(b, "DTSTART")) };
}).filter(Boolean);

widget = {
  layout: 2,
  initialState: { cars: [], at: 0 }, refreshMinutes: EVERY,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const r = await fetch(FEED);
    if (!r.ok) throw new Error("HTTP " + r.status + " for Kalender: " + (await r.text()).slice(0, 200));
    const body = await r.text();
    if (!/BEGIN:VCALENDAR/.test(body)) throw new Error("Kalender: keine ICS-Datei");
    ctx.state.cars = parse(body).filter(e => e.b > ctx.now).sort((x, y) => x.a - y.a).slice(0, 40);
    ctx.state.at = ctx.now;
  },
  timeline(ctx) { const at = ctx.state.cars.slice(0, 6).flatMap(e => [e.a - HOUR, e.a, e.b]);
    const d = new Date(ctx.now), mid = [1, 2, 3].map(i => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i).getTime() + 1000);
    return [...new Set([...at, ...mid])].filter(x => x > ctx.now).sort((x, y) => x - y).slice(0, 12).map(at => ({ at, state: {} })); },
  relevantNow(ctx) { return ctx.state.cars.some(e => ctx.now >= e.a - HOUR && ctx.now < e.a + 30 * 60000); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, now = ctx.now, cars = ctx.state.cars.filter(e => e.b > now), day = x => dayOf(x, ctx.timeZone), today = day(now);
    const clock = formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone });
    const hm = x => clock.format(new Date(x)), on = e => Math.max(today, day(e.a)), wd = e => sayDay(on(e), ctx.locale, { weekday: "short" });
    const rel = e => { const n = on(e) - today; return e.a <= now ? "läuft" : n === 0 ? "heute" : n === 1 ? "morgen" : sayDay(on(e), ctx.locale, { weekday: "short", day: "numeric", month: "numeric" }); };
    const meta = e => [e.job, e.a <= now ? "läuft bis " + (day(e.b) > today ? sayDay(day(e.b), ctx.locale, { weekday: "short" }) : hm(e.b)) : rel(e) + (e.allDay ? "" : ", " + hm(e.a))].filter(Boolean).join(" · ");
    // Das Kalenderblatt (oben, groß) und der Datums-Chip (in den Zeilen); das nächste Auto ist gelb mit Rand
    const blatt = (e, size) => VStack({ spacing: 0, width: size, height: size, background: GELB, cornerRadius: "concentric" },
      t(e.a <= now ? "jetzt" : wd(e), 15, "semibold", { color: DUNKEL }), t(sayDay(on(e), ctx.locale, { day: "numeric" }), 28, "bold", { color: DUNKEL, accentable: true }));
    const dm = e => sayDay(on(e), ctx.locale, { day: "2-digit", month: "2-digit" });
    const chip = (e, first, label, w) => t(label, 13, "bold", { color: first ? DUNKEL : ink, background: first ? GELB : well, cornerRadius: 8, width: w, height: 26, border: first ? { color: DUNKEL, width: 2 } : undefined });
    const time = e => (e.a <= now ? "bis " + (day(e.b) > today ? sayDay(day(e.b), ctx.locale, { weekday: "short" }) : hm(e.b)) : e.allDay ? "ganztags" : hm(e.a));
    const again = round("arrow-clockwise", "Aktualisieren", "refresh", {}, { frameAlign: "trailing", height: 32 });
    const head = s => Header({ height: 32, padding: { trailing: f === "small" ? 0 : 36 } }, t(s, f === "small" ? 15 : 17, "semibold", { ...LEFT, minScale: 0.8 }));
    const count = cars.length === 1 ? "1 Auto" : cars.length + " Autos";
    if (!cars.length) {
      const [big, note] = !ctx.state.at ? ["Lädt", "Kalender"] : ["Nichts geplant", "Aufträge"];
      return VStack({ ...base, align: "leading", spacing: 2 }, HStack({ align: "top", maxWidth: "infinity" }, Icon("car", { font: 28, style: "duotone", color: ink, fill: GELB, width: 44, height: 44, label: "Aufträge" }), Spacer(), f === "small" ? null : again),
        Spacer(), t(note, 15, "regular", { color: gray, minScale: 0.6 }), t(big, f === "small" ? 17 : 28, "bold", { minScale: 0.6 }));
    }
    // Zeile: Tag-Chip · Auto über Leistung und Uhrzeit, alles 13 pt
    const row = (e, i, h) => HStack({ spacing: 12, height: h, ...LEFT },
      chip(e, i === 0, e.a <= now ? "jetzt" : wd(e) + " " + sayDay(on(e), ctx.locale, { day: "numeric" }) + ".", 68),
      VStack({ align: "leading", spacing: 4, ...LEFT }, t(e.car, 13, "semibold"), second((e.job ? e.job + " · " : "") + time(e), 13)));
    const list = (title, items, first, h) => ZStack({ align: "topTrailing", ...FULL }, List({ id: "autos", spacing: 0 }, head(title), items.map((e, i) => row(e, i + first, h))), again);
    if (f === "small") return List({ ...base, id: "autos", spacing: 0 }, head(count),
      cars.map((e, i) => VStack({ align: "leading", spacing: 4, height: ctx.height - 72, padding: { top: 4 }, ...LEFT },
        t(e.car, 15, "semibold", { lineLimit: 2 }), Spacer({ minLength: 0 }), chip(e, i === 0, e.a <= now ? "jetzt" : dm(e) + " " + time(e), 118))));
    if (f === "medium") return ZStack({ ...base, padding: { horizontal: 4 }, align: "topTrailing" }, List({ id: "autos", spacing: 0 }, head(count + " geplant"), cars.map((e, i) => row(e, i, Math.floor((ctx.height - 68) / 2)))), again);
    // Groß: das nächste Auto oben, dann der Rest. Extra groß: dazu die nächsten 3 Wochen als Raster
    const [it, ...rest] = cars, wide = f === "extraWide", xl = f === "extraLarge";
    const top = HStack({ spacing: 16, ...LEFT }, blatt(it, 76), VStack({ align: "leading", spacing: 4, ...LEFT },
      second(it.a <= now ? "In Arbeit" : "Als Nächstes", 15), t(it.car, it.car.length > 8 ? 20 : 28, "bold", { lineLimit: 2, padding: { bottom: 4 } }), second((it.job || "Auftrag") + "\n" + dm(it) + " · " + time(it), 15, { lineLimit: 2 })));
    const after = rest.length ? "Danach · " + rest.length : "Danach nichts geplant";
    if (!xl && !wide) return VStack({ ...base, align: "leading", spacing: 16 }, HStack({ padding: { trailing: 36 }, ...LEFT }, top), list(after, rest, 1, 56));
    const gw = wide ? Math.floor((ctx.width - 40 - 32) / 2) - 8 : ctx.width - 48, monday = today - (new Date(today * DAY).getUTCDay() + 6) % 7, cells = Array.from({ length: 21 }, (_, i) => monday + i);
    const busy = d => cars.filter(e => day(e.a) <= d && day(e.b - 1) >= d).length;
    const grid = VStack({ align: "leading", spacing: 6, width: gw }, second("Autos in den nächsten 3 Wochen", 15),
      HStack({ spacing: 0, width: gw }, cells.slice(0, 7).map(d => second(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, { color: muted, maxWidth: "infinity", textAlign: "center" }))),
      Dots({ data: cells.map(d => (d < today ? null : busy(d) ? 1 : 0)), columns: 7, gap: 0.25, shape: "rounded", color: GELB, today: today - monday, width: gw, height: Math.ceil(gw * 3 / 7), label: "Tage mit Autos" }));
    if (wide) return HStack({ ...base, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 16, ...FULL }, top, grid), list(after, rest, 1, 56));
    return VStack({ ...base, align: "leading", spacing: 16 }, HStack({ padding: { trailing: 36 }, ...LEFT }, top), grid, list(after, rest, 1, 56));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const e = ctx.state.cars.find(x => x.b > ctx.now);
      return VStack({ spacing: 0 }, Icon("car", { font: 17, label: "Nächstes Auto" }), Text(e ? sayDay(Math.max(dayOf(ctx.now, ctx.timeZone), dayOf(e.a, ctx.timeZone)), ctx.locale, { weekday: "short" }) : "–", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const e = ctx.state.cars.find(x => x.b > ctx.now), clock = formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone });
      return VStack({ align: "leading", spacing: 0, ...LEFT }, Text("Nächstes Auto", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(e ? e.car : "Nichts geplant", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(e ? sayDay(Math.max(dayOf(ctx.now, ctx.timeZone), dayOf(e.a, ctx.timeZone)), ctx.locale, { weekday: "short", day: "numeric", month: "numeric" }) + (e.allDay ? "" : ", " + clock.format(new Date(e.a))) : "", { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const e = ctx.state.cars.find(x => x.b > ctx.now);
      return Text(e ? (e.car + " · " + sayDay(Math.max(dayOf(ctx.now, ctx.timeZone), dayOf(e.a, ctx.timeZone)), ctx.locale, { weekday: "short" })).slice(0, 24) : "Kein Auto geplant", { lineLimit: 1 }); },
  },
};
