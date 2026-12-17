// Carcura Umsatz: Monatsumsatz aus Lexware gegen 1.300 € Fixkosten. Die Daten schreibt ein geplanter Lauf als data.json.
const FIX = 1300, DAY = 86400000;
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const { t, second, accent, ink, well, root } = system({ ground: P("#FFFFFF", "#16181D"), well: P("#F2F3F5", "#23262D"), ink: P("#16181D", "#F4F5F7"), gray: P("#16181DB3", "#F4F5F7B3"), accent: P("#16181D", "#E8F320") });
const TRACK = { color: ink, opacity: 0.15 }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const euro = (v, locale) => new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Math.round(v));
const monthOf = (key, locale, month = "long") => formatOf(locale, { month, timeZone: "UTC" }).format(new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, 15)));
const keyNow = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "2-digit" }).formatToParts(new Date(now))) p[type] = value; return p.year + "-" + p.month; };
// der Balken: Anteil an den Fixkosten
const bar = (v, w, h = 10) => ZStack({ align: "leading", width: w, height: h, clip: "capsule", privacy: true }, Capsule({ fill: TRACK }), Capsule({ fill: accent, width: Math.max(v > 0 ? h : 0, Math.min(1, v / FIX) * w), opacity: v > 0 ? 1 : 0 }));

widget = {
  layout: 2,
  initialState: { at: 0, monate: [] },
  refreshMinutes: 720,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    ctx.state.at = isNaN(at) ? 0 : at;
    ctx.state.monate = (d && Array.isArray(d.monate) ? d.monate : []).filter(r => r && typeof r.m === "string" && /^\d{4}-\d{2}$/.test(r.m) && typeof r.sum === "number").slice(-12).map(r => ({ m: r.m, sum: r.sum }));
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, s = ctx.state, L = ctx.locale, w = ctx.width - 40, small = f === "small", tall = f === "large" || f === "extraLarge", xl = f === "extraLarge";
    const key = keyNow(ctx.now, ctx.timeZone), year = key.slice(0, 4), has = s.at > 0 && s.monate.length > 0;
    const sumOf = k => (s.monate.find(r => r.m === k) || { sum: 0 }).sum;
    const now = sumOf(key), jahr = s.monate.filter(r => r.m.startsWith(year)).reduce((a, r) => a + r.sum, 0);
    const old = s.at > 0 && ctx.now - s.at > 2 * DAY;
    const hero = has ? euro(now, L) : "– €";
    // Zeile unter dem Balken: Anteil, oder nach 2 verpassten Läufen das Alter
    const meta = z => old ? HStack({ spacing: 4, ...LEFT }, second("Stand", z), Text({ date: s.at, style: "relative", font: z, color: { light: "#16181DB3", dark: "#F4F5F7B3" }, lineLimit: 1, ...LEFT }))
      : second(has ? (tall ? "Fixkosten " + euro(FIX, L) + " · " : "Fixkosten ") + share(now, FIX) + " %" : tall ? "Kommt mit dem ersten Lauf" : "Daten folgen", z, { ...LEFT, privacy: has });
    const top = (bw, z) => VStack({ align: "leading", spacing: 0 },
      second("Umsatz " + monthOf(key, L), 15, { minScale: 0.6 }),
      t(hero, 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6, privacy: true, padding: { bottom: 8 } }),
      bar(has ? now : 0, bw), Spacer({ minLength: 6, maxHeight: 6 }), meta(13));
    if (small) return VStack({ ...root, align: "leading", spacing: 0 }, Icon("coins", { font: 17, style: "duotone", color: ink, fill: { light: "#E8F320", dark: "#E8F320" }, label: "Umsatz" }), Spacer(), top(w, 13));
    const last = s.monate.slice(-6);
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "center" },
      VStack({ align: "leading", spacing: 0, width: 140 }, Spacer(), top(140, 13), Spacer({ minLength: 0, maxHeight: 4 })),
      has ? Chart({ type: "bar", data: last.map(r => ({ x: monthOf(r.m, L, "short").replace(".", ""), y: r.sum })), color: accent, goal: FIX, highlight: -1, barRadius: 4, yAxis: false, axisColor: { light: "#16181D9E", dark: "#F4F5F78C" }, privacy: true, ...FULL })
        : VStack({ ...FULL, spacing: 4, align: "center" }, Icon("chart-bar", { font: 28, style: "duotone", color: ink, fill: "#E8F320", label: "Verlauf" }), second("Verlauf folgt", 13)));
    // groß: oben der Monat und das Jahr, dann die Monate als Zeilen mit Balken
    const HEAD = 100, TILES = 54, head = HStack({ align: "top", spacing: 12, height: HEAD }, top(w - 112, 13), VStack({ align: "trailing", spacing: 0, width: 100 }, second("Jahr " + year, 15), t(has ? euro(jahr, L) : "– €", 20, "semibold", { minScale: 0.6, privacy: true })));
    const tiles = xl ? (() => { const rs = s.monate.filter(r => r.m <= key), best = rs.reduce((a, r) => (r.sum > a.sum ? r : a), { m: key, sum: 0 }), over = rs.filter(r => r.sum >= FIX).length;
      const tile = (label, value) => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, second(label, 13), t(value, 15, "semibold", { minScale: 0.7, privacy: true }));
      return HStack({ spacing: 8, height: TILES, align: "bottom" }, tile("Ø Monat", has ? euro(rs.reduce((a, r) => a + r.sum, 0) / Math.max(1, rs.length), L) : "–"), tile("Top-Monat", has ? monthOf(best.m, L, "short").replace(".", "") : "–"), tile("Fixkosten", has ? over + " von " + rs.length : "–")); })() : null;
    const n = xl ? 9 : 5, used = HEAD + (xl ? TILES : 0) + 12, rh = Math.floor((ctx.height - 72 - used) / n), max = Math.max(FIX, ...s.monate.map(r => r.sum));
    const row = r => HStack({ spacing: 12, height: rh, maxWidth: "infinity", frameAlign: "leading" },
      t(monthOf(r.m, L) + (r.m.slice(0, 4) !== year ? " " + r.m.slice(2, 4) : ""), 15, r.m === key ? "semibold" : "regular", { width: 100, frameAlign: "leading" }),
      ZStack({ align: "leading", width: w - 200, height: 8, clip: "capsule", privacy: true }, Capsule({ fill: TRACK }), Capsule({ fill: accent, width: Math.max(8, r.sum / max * (w - 200)), opacity: r.sum > 0 ? 1 : 0 })),
      t(euro(r.sum, L), 15, r.m === key ? "semibold" : "regular", { monospacedDigit: true, width: 76, textAlign: "trailing", frameAlign: "trailing", privacy: true }));
    const rows = [...s.monate].reverse();
    return VStack({ ...root, align: "leading", spacing: 0 }, head, tiles, Rectangle({ fill: "clear", height: 12 }),
      rows.length ? List({ id: "monate", spacing: 0 }, Header({ height: 32 }, t("Monate", 17, "semibold", { minScale: 0.8, ...LEFT })), rows.map(row))
        : VStack({ ...FULL, spacing: 6, align: "center" }, Icon("chart-bar", { font: 34, style: "duotone", color: ink, fill: "#E8F320", label: "Verlauf" }), second("Die Monate kommen mit dem ersten Lauf", 15)));
  },
  lockScreen: {
    circular(ctx) { const k = keyNow(ctx.now, ctx.timeZone), v = (ctx.state.monate.find(r => r.m === k) || { sum: 0 }).sum;
      return Gauge({ value: Math.min(v, FIX), min: 0, max: FIX, style: "circularCapacity", label: "Umsatz", valueLabel: Text(ctx.state.at ? Math.round(v / 100) / 10 + "k" : "–", { privacy: true }), privacy: true }); },
    rectangular(ctx) { const k = keyNow(ctx.now, ctx.timeZone), v = (ctx.state.monate.find(r => r.m === k) || { sum: 0 }).sum;
      return VStack({ align: "leading", spacing: 2, ...FULL }, Text("Umsatz " + monthOf(k, ctx.locale), { font: 15, weight: "semibold", lineLimit: 1 }), Text(ctx.state.at ? euro(v, ctx.locale) : "– €", { font: 20, weight: "bold", privacy: true, lineLimit: 1 }), Text("Fixkosten " + share(v, FIX) + " %", { font: 13, lineLimit: 1, privacy: true })); },
    inline(ctx) { const k = keyNow(ctx.now, ctx.timeZone), v = (ctx.state.monate.find(r => r.m === k) || { sum: 0 }).sum; return Text("Umsatz " + (ctx.state.at ? euro(v, ctx.locale) : "–"), { privacy: true }); },
  },
};
