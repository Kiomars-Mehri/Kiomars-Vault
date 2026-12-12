// KIOMARS charts — one script for weekly, monthly, quarterly AND yearly notes.
// Weekly note named YYYY-Www, quarterly note YYYY-Q# (e.g. 2026-Q4),
// monthly note YYYY-MM… (e.g. 2026-10 or 2026-10-October), yearly note YYYY (e.g. 2026):
//   await dv.view("<folder of this file>", { chart: "sleep" });   // "sleep" | "habits" | "activity" | "wheel" | "habit-heat" | "project-heat" | "months"

const CONFIG = {
  dailyBase: "02 - Inkstone/01 - Daily",   // then /YYYY/ then /MM-MMMM/ (matched by the MM prefix)
  weekStartsOn: 6,                          // 6 = Saturday
  activityHeading: "Activity Log",
  domains: ["Body", "Mind", "Finance", "Relationship"],
  sleep: { bedtime: "sleep-bedtime", wake: "sleep-waketime", quality: "sleep-quality", energy: "sleep-energy" },
  qualityLabels: ["Poor", "Fair", "Good"],
  energyLabels: ["Tired", "Normal", "Fresh"],
  habitSlots: 9,
  habitValues: ["Done", "Undone", "Not recorded"],
  maxSleepHours: 20,
  streakAt: 3,                              // habit heatmaps: this many Done days in a row = brightest colour
  habitEmoji: [[/wak/i, "⏰"], [/medit/i, "🧘"], [/hydr|water/i, "💧"], [/hyg|care/i, "💅"], [/stud/i, "👨‍🎓"], [/read|book/i, "📖"], [/flash/i, "🃏"], [/commun/i, "🦜"]],
  wheelStyle: "polar",                      // "polar" (coloured wedges) or "radar" (coloured points)
};
const TICK = "#aaaaaa", GRID = "#333333";   // same look as your existing charts
const PALETTE = ["#4A9EFF", "#7D6FBB", "#00FF4C", "#FF6B35", "#FFD700", "#FF6B9D", "#21c3a8", "#bd93f9", "#fe8019", "#88c0d0", "#a6e22e", "#f7b79b"];
const HABIT_PALETTES = [   // habit-1 … habit-9, from your own heatmap themes
  ["#2d1b4e", "#7c3aed", "#bd93f9"],   // Dracula Purple
  ["#4a3000", "#d4820a", "#FFD700"],   // Amber
  ["#2e3440", "#5e81ac", "#88c0d0"],   // Nord Arctic
  ["#1e1e2e", "#8839ef", "#cba6f7"],   // Catppuccin Mauve
  ["#2a1a1f", "#b4637a", "#ebbcba"],   // Rose Pine
  ["#16161d", "#2d4f67", "#7fb4ca"],   // Kanagawa Wave
  ["#1a2a1a", "#3d9970", "#a6e22e"],   // Monokai Green
  ["#2a1f00", "#e6b450", "#ffcc66"],   // Ayu Sunrise
  ["#011627", "#0d7377", "#21c3a8"],   // Night Owl Teal
];
const PROJECT_PALETTES = [  // projects, biggest first
  ["#1a4a7a", "#2d7dd2", "#4A9EFF"],   // Ocean Blue
  ["#1a4a2a", "#2d9e4a", "#00FF4C"],   // Emerald Forest
  ["#4a3000", "#d4820a", "#FFD700"],   // Amber
  ["#2d1b4e", "#7c3aed", "#bd93f9"],   // Dracula Purple
  ["#2a1a1f", "#b4637a", "#ebbcba"],   // Rose Pine
  ["#2e3440", "#5e81ac", "#88c0d0"],   // Nord Arctic
  ["#2d4f67", "#3d9970", "#a6e22e"],
  ["#2a1f00", "#e6b450", "#ffcc66"],   // Ayu Sunrise
  ["#1e1e2e", "#8839ef", "#cba6f7"],   // Catppuccin Mauve
  ["#011627", "#0d7377", "#21c3a8"],   // Night Owl Teal
];
const OTHER = "Other / invalid";
const DOMAIN_COLORS = { Body: "#00FF4C", Mind: "#4A9EFF", Finance: "#FFD700", Relationship: "#FF6B9D", [OTHER]: "#888888" };

// ---------- helpers ----------
const fmtMin = (m) => {
  m = Math.round(m);
  const h = Math.floor(m / 60), r = m % 60;
  return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`;
};
const fmtClock = (min) => {
  const x = ((Math.round(min) % 1440) + 1440) % 1440;
  return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0");
};
const num = (v) => {
  if (typeof v === "number" && isFinite(v)) return v;
  if (typeof v === "string" && /^\s*\d+(\.\d+)?\s*$/.test(v)) return Number(v);
  return null;
};

// 2330 / "2330" / 700 / "07:00" -> minutes since midnight, or null if invalid
function parseTime(v) {
  if (v === null || v === undefined || v === "") return null;
  let h, m;
  if (typeof v === "number") {
    if (!Number.isInteger(v) || v < 0 || v > 2359) return null;
    h = Math.floor(v / 100); m = v % 100;
  } else {
    const s = String(v).trim();
    const mm = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(s);
    if (mm) { h = +mm[1]; m = +mm[2]; }
    else if (/^\d{3,4}$/.test(s)) { const n = +s; h = Math.floor(n / 100); m = n % 100; }
    else return null;
  }
  return h > 23 || m > 59 ? null : h * 60 + m;
}

// Saturday-start weeks; week 1 = the week containing 1 January. Override with `week-start: YYYY-MM-DD`.
function weekRange(name) {
  const m = /^(\d{4})-W(\d{1,2})$/.exec(name);
  if (!m) return null;
  const y = +m[1], w = +m[2];
  if (w < 1 || w > 53) return null;
  const back = (moment([y, 0, 1]).day() - CONFIG.weekStartsOn + 7) % 7;
  const start = moment([y, 0, 1]).subtract(back, "days").add((w - 1) * 7, "days").startOf("day");
  const end = start.clone().add(6, "days");
  const nextJan1 = moment([y + 1, 0, 1]);
  if (w > 1 && (start.year() > y || (!nextJan1.isBefore(start, "day") && !nextJan1.isAfter(end, "day")))) return null;
  return { start, end };
}

// Quarterly notes: calendar quarters, filename (or `quarter:` property) like 2026-Q4
function quarterRange(src) {
  const m = /^(\d{4})-Q([1-4])(?!\d)/i.exec(String(src));
  if (!m) return null;
  const start = moment([+m[1], (+m[2] - 1) * 3, 1]).startOf("day");
  return { start, end: start.clone().add(3, "months").subtract(1, "days").startOf("day"), q: +m[2], y: +m[1] };
}

// Monthly notes: filename (or `month:` property) starting with YYYY-MM
function monthRange(src) {
  const m = /^(\d{4})-(\d{2})(?!\d)/.exec(String(src));
  if (!m || +m[2] < 1 || +m[2] > 12) return null;
  const start = moment([+m[1], +m[2] - 1, 1]).startOf("day");
  return { start, end: start.clone().endOf("month").startOf("day") };
}

// Yearly notes: filename (or `year:` property) like 2026
function yearRange(src) {
  const m = /^(\d{4})$/.exec(String(src));
  if (!m) return null;
  const start = moment([+m[1], 0, 1]).startOf("day");
  return { start, end: start.clone().endOf("year").startOf("day"), y: +m[1] };
}

const FIELD = /\[([A-Za-z][\w-]*)::\s*((?:\[\[[^\]]*\]\]|[^\]])*)\]/g;
const WIKILINK = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/;

function activityLines(text) {
  const out = []; let level = null;
  for (const line of text.split(/\r?\n/)) {
    const h = /^(#{1,6})\s+(.*?)\s*$/.exec(line);
    if (h) {
      if (level !== null && h[1].length <= level) break;
      if (level === null && h[2].toLowerCase() === CONFIG.activityHeading.toLowerCase()) level = h[1].length;
      continue;
    }
    if (level !== null && /^\s*[-*]\s+/.test(line) && /\[[A-Za-z][\w-]*::/.test(line)) out.push(line);
  }
  return out;
}

function parseActivity(line, dailyPath) {
  const f = {};
  for (const m of line.matchAll(FIELD)) if (!(m[1].toLowerCase() in f)) f[m[1].toLowerCase()] = m[2].trim();
  const minutes = num(f.minutes);
  const rawDomain = (f.domain || "").trim();
  const domain = CONFIG.domains.find((d) => d.toLowerCase() === rawDomain.toLowerCase()) || OTHER;
  let project = null;
  const pm = f.project ? WIKILINK.exec(f.project) : null;
  if (pm) {
    const linkpath = pm[1].trim();
    const dest = app.metadataCache.getFirstLinkpathDest(linkpath, dailyPath);
    project = {
      key: dest ? dest.path : "unresolved:" + linkpath,
      path: dest ? dest.path : null,
      display: (pm[2] && pm[2].trim()) || (dest ? dest.basename : linkpath.split("/").pop()),
      folder: (dest ? dest.path : linkpath).split("/").slice(0, -1).join("/"),
    };
  } else if (f.project) {
    project = { key: "text:" + f.project, path: null, display: f.project, folder: "" };
  }
  return { minutes, domain, project, valid: minutes !== null && minutes > 0 };
}

function findDaily(d) {
  const yf = app.vault.getAbstractFileByPath(`${CONFIG.dailyBase}/${d.format("YYYY")}`);
  const re = new RegExp(`^${d.format("MM")}(\\D|$)`);
  const mf = yf && yf.children ? yf.children.find((c) => c.children && re.test(c.name)) : null;
  const ds = d.format("YYYY-MM-DD");
  return mf ? mf.children.find((c) => c.extension === "md" && (c.basename === ds || c.basename.startsWith(ds + "-"))) || null : null;
}

// ---------- week + daily notes ----------
const kind = input && input.chart;
const cur = dv.current();
const nm = cur.file.name;
const curFile = app.vault.getAbstractFileByPath(cur.file.path || "");
const fmCur = curFile && curFile.extension ? app.metadataCache.getFileCache(curFile)?.frontmatter || {} : {};
let range, period = "week";
const wsOverride = fmCur["week-start"] ? moment(String(fmCur["week-start"]), "YYYY-MM-DD", true) : null;
if (wsOverride && wsOverride.isValid()) range = { start: wsOverride.startOf("day"), end: wsOverride.clone().add(6, "days") };
else if (/^\d{4}-W\d{1,2}$/.test(nm)) range = weekRange(nm);
else if (/^\d{4}-Q[1-4]/i.test(String(fmCur.quarter || nm))) { period = "quarter"; range = quarterRange(fmCur.quarter || nm); }
else if (/^\d{4}$/.test(String(fmCur.year || nm))) { period = "year"; range = yearRange(fmCur.year || nm); }
else { period = "month"; range = monthRange(fmCur.month ? fmCur.month : nm); }
if (!range) {
  await dv.paragraph(`⚠️ “${nm}” is not a usable name. Weekly notes: \`2026-W43\` (or a \`week-start: YYYY-MM-DD\` property). Quarterly notes: \`2026-Q4\`. Monthly notes: start the name with \`YYYY-MM\` (or add a \`month: 2026-10\` property). Yearly notes: \`2026\` (or add a \`year: 2026\` property).`);
  return;
}
const { start, end } = range;
const nDays = end.diff(start, "days") + 1;
const rangeText = period === "year" ? `${start.format("YYYY")} · ${nDays} days`
  : period === "month" ? `${start.format("MMMM YYYY")} · ${nDays} days`
  : period === "quarter" ? `Q${range.q} ${range.y} · ${start.format("D MMM")} → ${end.format("D MMM")} · ${nDays} days`
  : `${start.format("ddd D MMM")} → ${end.format("ddd D MMM YYYY")}`;

const needActivities = kind === "activity" || kind === "wheel" || kind === "project-heat" || kind === "months" || (input && input.returnModel);
const days = [];
for (let i = 0; i < nDays; i++) {
  const d = start.clone().add(i, "days");
  const file = findDaily(d);
  const day = { ds: d.format("YYYY-MM-DD"), label: d.format(period === "year" || period === "month" ? "MM-DD" : "ddd MM-DD"), exists: !!file, path: file ? file.path : null, fm: {}, acts: [], badLines: 0 };
  if (file) {
    day.fm = app.metadataCache.getFileCache(file)?.frontmatter || {};
    if (needActivities) {
      const text = await app.vault.cachedRead(file);
      for (const line of activityLines(text)) {
        const a = parseActivity(line, file.path);
        if (a.valid) day.acts.push(a); else day.badLines++;
      }
    }
  }
  days.push(day);
}
const labels = days.map((d) => d.label);

// ---------- sleep ----------
const bedPlot = (m) => (m === null ? null : (m < 720 ? m + 1440 : m));   // after-midnight bedtimes plot as 24+
const sleep = days.map((d) => {
  const r = { bed: null, wake: null, dur: null, quality: null, energy: null, status: "missing" };
  if (!d.exists) return r;
  const S = CONFIG.sleep;
  const provided = Object.values(S).some((k) => d.fm[k] !== undefined && d.fm[k] !== null && d.fm[k] !== "");
  r.bed = parseTime(d.fm[S.bedtime]); r.wake = parseTime(d.fm[S.wake]);
  if (r.bed !== null && r.wake !== null) {
    const m = (r.wake - r.bed + 1440) % 1440;   // crosses midnight correctly
    r.dur = m > 0 && m <= CONFIG.maxSleepHours * 60 ? m : null;
  }
  const q = num(d.fm[S.quality]), e = num(d.fm[S.energy]);
  r.quality = q !== null && [0, 1, 2].includes(q) ? q : null;
  r.energy = e !== null && [0, 1, 2].includes(e) ? e : null;
  const any = r.bed !== null || r.wake !== null || r.quality !== null || r.energy !== null;
  r.status = any ? (r.dur !== null ? "ok" : "partial") : provided ? "invalid" : "missing";
  return r;
});

// ---------- habits (habit-N name + habit-N-status, grouped by trimmed name) ----------
const hv = Object.fromEntries(CONFIG.habitValues.map((v) => [v.toLowerCase(), v]));
const habitMap = new Map();
days.forEach((d, di) => {
  if (!d.exists) return;
  for (let n = 1; n <= CONFIG.habitSlots; n++) {
    const name = String(d.fm[`habit-${n}`] ?? "").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (!habitMap.has(key)) habitMap.set(key, { name: name[0].toUpperCase() + name.slice(1), slot: n, status: Array(nDays).fill(null) });
    const h = habitMap.get(key);
    if (h.status[di] === null) h.status[di] = hv[String(d.fm[`habit-${n}-status`] ?? "").trim().toLowerCase()] || "Not recorded";
  }
});
const habits = [...habitMap.values()].map((h) => {
  const c = (s) => h.status.filter((x) => x === s).length;
  const done = c("Done"), undone = c("Undone");
  return { ...h, done, undone, unrec: c("Not recorded"), rate: done + undone ? done / (done + undone) : null };
});

// ---------- activities (each record counted once) ----------
const acts = days.flatMap((d, di) => d.acts.map((a) => ({ ...a, di })));
const total = acts.reduce((s, a) => s + a.minutes, 0);
const domainTotals = {}, domainCounts = {};
[...CONFIG.domains, OTHER].forEach((d) => { domainTotals[d] = 0; domainCounts[d] = 0; });
acts.forEach((a) => { domainTotals[a.domain] += a.minutes; domainCounts[a.domain]++; });
const projMap = new Map();
for (const a of acts) {
  if (!a.project) continue;
  if (!projMap.has(a.project.key)) projMap.set(a.project.key, { ...a.project, minutes: 0, count: 0, byDay: Array(nDays).fill(0), cntDay: Array(nDays).fill(0) });
  const r = projMap.get(a.project.key);
  r.minutes += a.minutes; r.count++; r.byDay[a.di] += a.minutes; r.cntDay[a.di]++;
}
const projects = [...projMap.values()].sort((a, b) => b.minutes - a.minutes);
const dup = {};
projects.forEach((p) => { dup[p.display] = (dup[p.display] || 0) + 1; });
projects.forEach((p) => { if (dup[p.display] > 1) p.display += ` (${p.folder || "?"})`; });   // same name, different folders

const model = { start: start.format("YYYY-MM-DD"), end: end.format("YYYY-MM-DD"), days, sleep, habits, acts, total, domainTotals, domainCounts, projects };
if (input && input.returnModel) return model;

// ---------- rendering ----------
function card(title, subtitle) {
  const el = dv.container.createEl("div");
  Object.assign(el.style, {
    margin: "0 0 2.75rem 0", padding: "1rem 1.25rem 1.25rem", borderRadius: "12px",
    background: "var(--background-secondary)", border: "1px solid var(--background-modifier-border)",
  });
  const h = el.createEl("div", { text: title });
  Object.assign(h.style, { fontSize: "1.2em", fontWeight: "600" });
  const s = el.createEl("div", { text: subtitle });
  Object.assign(s.style, { color: "var(--text-muted)", fontSize: "0.85em", margin: "2px 0 14px" });
  return el;
}
function note(el, text) {
  const p = el.createEl("div", { text });
  Object.assign(p.style, { color: "var(--text-muted)", fontSize: "0.85em", marginTop: "10px" });
}
function chartIn(el, cfg) {
  if (typeof window.renderChart !== "function") return note(el, "ℹ️ Charts plugin not found (window.renderChart is missing).");
  const box = el.createEl("div");
  window.renderChart(cfg, box);
}
const legend = { display: true, labels: { color: TICK } };
const xAxis = { ticks: { color: TICK, maxRotation: 45, maxTicksLimit: 15 }, grid: { display: false } };

try {
  if (kind === "sleep") {
    const ok = sleep.filter((s) => s.dur !== null).length;
    const el = card("😴 Sleep", `${rangeText} · ${ok} of ${nDays} nights with both times recorded`);
    const bed = sleep.map((s) => (s.bed === null ? null : +(bedPlot(s.bed) / 60).toFixed(3)));
    const wake = sleep.map((s) => (s.wake === null ? null : +(s.wake / 60).toFixed(3)));
    const hasQ = sleep.some((s) => s.quality !== null), hasE = sleep.some((s) => s.energy !== null);
    const hours = [...bed, ...wake].filter((x) => x !== null);
    if (!hours.length && !hasQ && !hasE) return note(el, `No sleep data recorded this ${period}.`);
    let lo = 0, hi = 24, step = 1;
    if (hours.length) {
      lo = Math.floor(Math.min(...hours)) - 1; hi = Math.ceil(Math.max(...hours)) + 1;
      if (hi - lo > 12) { step = 2; lo -= lo % 2; }
    }
    const pr = nDays > 45 ? 2 : nDays > 10 ? 3 : 4;
    const ds = [];
    if (bed.some((x) => x !== null)) ds.push({ label: "Sleep time", data: bed, borderColor: "#7D6FBB", backgroundColor: "rgba(125,111,187,0.1)", borderWidth: 2, pointRadius: pr, tension: 0.3, fill: true, yAxisID: "y" });
    if (wake.some((x) => x !== null)) ds.push({ label: "Wake-up time", data: wake, borderColor: "#4A9EFF", backgroundColor: "rgba(74,158,255,0.1)", borderWidth: 2, pointRadius: pr, tension: 0.3, fill: true, yAxisID: "y" });
    if (hasQ) ds.push({ label: "Sleep quality", data: sleep.map((s) => s.quality), borderColor: "#FFD700", backgroundColor: "rgba(255,215,0,0.05)", borderWidth: 2, pointRadius: pr + 1, pointStyle: "rectRot", tension: 0.3, fill: false, yAxisID: "y2" });
    if (hasE) ds.push({ label: "Morning energy", data: sleep.map((s) => s.energy), borderColor: "#00FF4C", backgroundColor: "rgba(0,255,76,0.05)", borderWidth: 2, pointRadius: pr, tension: 0.3, fill: false, yAxisID: "y3" });
    chartIn(el, {
      type: "line",
      data: { labels, datasets: ds },
      options: {
        spanGaps: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend,
          tooltip: { callbacks: {
            label: (c) => {
              const n = c.dataset.label;
              if (n === "Sleep time" || n === "Wake-up time") return `${n}: ${fmtClock(c.parsed.y * 60)}`;
              return `${n}: ${(n === "Sleep quality" ? CONFIG.qualityLabels : CONFIG.energyLabels)[c.parsed.y]}`;
            },
            footer: (items) => { const s = sleep[items[0].dataIndex]; return s.dur !== null ? "Slept " + fmtMin(s.dur) : ""; },
          } },
        },
        scales: {
          y: { type: "linear", position: "left", display: hours.length > 0, min: lo, max: hi,
            ticks: { color: "#4A9EFF", stepSize: step, callback: (v) => fmtClock(v * 60) }, grid: { color: GRID } },
          y2: { type: "linear", position: "right", display: hasQ, min: 0, max: 2,
            ticks: { color: "#FFD700", stepSize: 1, callback: (v) => CONFIG.qualityLabels[v] || "" }, grid: { display: false } },
          y3: { type: "linear", position: "right", display: hasE, min: 0, max: 2,
            ticks: { color: "#00FF4C", stepSize: 1, callback: (v) => CONFIG.energyLabels[v] || "" }, grid: { display: false } },
          x: xAxis,
        },
      },
    });
    const gap = days.map((_, i) => i).filter((i) => sleep[i].status !== "ok");
    if (gap.length) note(el, `${gap.length} of ${nDays} days without both sleep times` + (nDays <= 7 ? ` (${gap.map((i) => `${days[i].label.slice(0, 3)} ${days[i].exists ? sleep[i].status : "no note"}`).join(", ")})` : "") + ". Gaps stay empty, never zero.");
  }

  else if (kind === "habits") {
    const rated = habits.filter((h) => h.rate !== null);
    const el = card("✅ Habits", `${rangeText} · completion = Done ÷ (Done + Undone); “Not recorded” is ignored`);
    if (!habits.length) return note(el, `No habit names found in the daily notes of this ${period}.`);
    if (!rated.length) return note(el, `Habits exist, but none has a Done/Undone status recorded this ${period}.`);
    chartIn(el, {
      type: "bar",
      data: { labels: rated.map((h) => h.name), datasets: [{ label: "Completion %", data: rated.map((h) => Math.round(h.rate * 100)), backgroundColor: rated.map((_, i) => PALETTE[i % PALETTE.length]), borderWidth: 0, borderRadius: 6 }] },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: {
          label: (c) => { const h = rated[c.dataIndex]; return `${c.parsed.y}% — ${h.done} done, ${h.undone} undone`; },
          footer: (items) => { const h = rated[items[0].dataIndex]; return h.unrec ? `${h.unrec} not recorded (ignored)` : ""; },
        } } },
        scales: { y: { min: 0, max: 100, ticks: { color: TICK, callback: (v) => v + "%" }, grid: { color: GRID } }, x: { ticks: { color: TICK }, grid: { display: false } } },
      },
    });
    const none = habits.filter((h) => h.rate === null).map((h) => h.name);
    if (none.length) note(el, "No Done/Undone recorded yet: " + none.join(", "));
  }

  else if (kind === "activity") {
    const el = card("🚀 Activity", `${rangeText} · ${fmtMin(total)} across ${acts.length} activities`);
    if (!acts.length) return note(el, `No activities recorded this ${period}.`);
    if (projects.length) chartIn(el, {
      type: "bar",
      data: { labels: projects.map((p) => p.display), datasets: [{ label: "Hours Spent", data: projects.map((p) => Math.round(p.minutes / 60 * 10) / 10), backgroundColor: projects.map((_, i) => PALETTE[i % PALETTE.length]), borderWidth: 0, borderRadius: 6 }] },
      options: {
        onClick: (e, els) => { if (els.length) { const p = projects[els[0].index]; if (p.path) app.workspace.openLinkText(p.path, "", false); } },
        plugins: { legend: { display: false }, tooltip: { callbacks: {
          label: (c) => { const p = projects[c.dataIndex]; return `${fmtMin(p.minutes)} · ${p.count} ${p.count === 1 ? "activity" : "activities"}`; },
          footer: () => "Click to open the project",
        } } },
        scales: { y: { beginAtZero: true, ticks: { color: TICK }, grid: { color: GRID } }, x: { ticks: { color: TICK }, grid: { display: false } } },
      },
    });
    const noProj = acts.filter((a) => !a.project).length;
    if (noProj) note(el, `${noProj} activit${noProj === 1 ? "y has" : "ies have"} no project link: counted in the table below, not in the chart.`);

    const gap = el.createEl("div"); gap.style.height = "18px";
    const tbl = el.createEl("table"); tbl.style.width = "100%";
    const hr = tbl.createEl("thead").createEl("tr");
    ["Domain", "Time", "Hours", "Share", "Activities"].forEach((t) => hr.createEl("th", { text: t }));
    const body = tbl.createEl("tbody");
    const names = [...CONFIG.domains, ...(domainCounts[OTHER] ? [OTHER] : [])];
    const row = (cells, bold) => {
      const tr = body.createEl("tr");
      cells.forEach((c, i) => {
        const td = tr.createEl("td");
        if (i === 0 && c.color) { const dot = td.createEl("span", { text: "● " }); dot.style.color = c.color; td.createEl("span", { text: c.t }); }
        else td.createEl("span", { text: String(c.t ?? c) });
        if (bold) td.style.fontWeight = "600";
      });
    };
    names.forEach((d) => row([
      { t: d, color: DOMAIN_COLORS[d] }, domainTotals[d] ? fmtMin(domainTotals[d]) : "—", (domainTotals[d] / 60).toFixed(2),
      (100 * domainTotals[d] / total).toFixed(1) + "%", domainCounts[d],
    ]));
    row([{ t: "Total" }, fmtMin(total), (total / 60).toFixed(2), "100%", acts.length], true);
  }

  else if (kind === "wheel") {
    const el = card("🎡 Wheel of life", `${rangeText} · time invested per domain`);
    if (!acts.length) return note(el, `No activities recorded this ${period}.`);
    const names = CONFIG.domains, cols = names.map((d) => DOMAIN_COLORS[d]);
    const hrs = names.map((d) => Math.round(domainTotals[d] / 60 * 10) / 10);
    const active = names.map((d) => new Set(acts.filter((a) => a.domain === d).map((a) => a.di)).size);
    const share = (d) => (100 * domainTotals[d] / total).toFixed(1);
    const polar = CONFIG.wheelStyle !== "radar";
    chartIn(el, {
      type: polar ? "polarArea" : "radar",
      data: { labels: names, datasets: [polar
        ? { label: "Hours", data: hrs, backgroundColor: cols.map((c) => c + "99"), borderColor: cols, borderWidth: 2 }
        : { label: "Hours", data: hrs, borderColor: "#bd93f9", backgroundColor: "rgba(189,147,249,0.18)", borderWidth: 2, pointBackgroundColor: cols, pointBorderColor: cols, pointRadius: 8 }] },
      options: {
        plugins: {
          legend: polar ? { display: true, position: "bottom", labels: { color: TICK } } : { display: false },
          tooltip: { callbacks: {
            label: (c) => `${names[c.dataIndex]}: ${fmtMin(domainTotals[names[c.dataIndex]])} · ${share(names[c.dataIndex])}% of tracked time`,
            footer: (items) => `Active on ${active[items[0].dataIndex]} of ${nDays} days`,
          } },
        },
        scales: { r: { min: 0, ticks: { color: TICK, backdropColor: "transparent", callback: (v) => v + "h" }, grid: { color: GRID }, angleLines: { color: GRID }, pointLabels: { color: TICK, font: { size: 13 } } } },
      },
    });
    note(el, names.map((d) => `${d} ${share(d)}%`).join(" · ") + " of tracked time");
  }

  else if (kind === "months") {
    const el = card("📊 Month by month", `${rangeText} · tracked time per month`);
    if (period !== "year") return note(el, "This chart is for yearly notes.");
    if (!acts.length) return note(el, "No activities recorded this year.");
    const names = [...CONFIG.domains, ...(domainCounts[OTHER] ? [OTHER] : [])];
    const byMonth = Array.from({ length: 12 }, () => Object.fromEntries(names.map((d) => [d, 0])));
    for (const a of acts) {
      const m = start.clone().add(a.di, "days").month();
      if (byMonth[m][a.domain] !== undefined) byMonth[m][a.domain] += a.minutes;
    }
    const datasets = names.map((d) => ({
      label: d,
      data: byMonth.map((x) => +(x[d] / 60).toFixed(2)),
      backgroundColor: DOMAIN_COLORS[d] + "cc",
      borderColor: DOMAIN_COLORS[d],
      borderWidth: 1,
    }));
    chartIn(el, {
      type: "bar",
      data: { labels: moment.monthsShort(), datasets },
      options: {
        plugins: { legend, tooltip: { callbacks: {
          label: (c) => `${c.dataset.label}: ${fmtMin(c.parsed.y * 60)}`,
        } } },
        scales: {
          x: { stacked: true, ticks: { color: TICK }, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, ticks: { color: TICK, callback: (v) => v + "h" }, grid: { color: GRID } },
        },
      },
    });
    note(el, `${(total / 60).toFixed(1)} h tracked across ${acts.length} ${acts.length === 1 ? "activity" : "activities"}.`);
  }

  else if (kind === "habit-heat" || kind === "project-heat") {
    const habitMode = kind === "habit-heat";
    const el = card(habitMode ? "🔥 Habit heatmaps" : "🗺️ Project heatmaps",
      habitMode ? `${rangeText} · dark = undone · mid = done · bright = done ${CONFIG.streakAt}+ days in a row · empty = not recorded`
                : `${rangeText} · minutes per day: dark under 30 · mid 30–59 · bright 60+`);
    const rcg = window.renderContributionGraph || (typeof renderContributionGraph === "function" ? renderContributionGraph : null);
    if (!rcg) return note(el, "ℹ️ Contribution Graph plugin not found (renderContributionGraph is missing).");
    const draw = (title, data, pal, rules) => {
      const box = el.createEl("div");
      rcg(box, {
        title, titleStyle: { textAlign: "center", fontSize: "15px", fontWeight: "normal" },
        graphType: "default", fromDate: start.format("YYYY-MM-DD"), toDate: end.format("YYYY-MM-DD"),
        startOfWeek: CONFIG.weekStartsOn, showCellRuleIndicators: true, fillTheScreen: true, enableMainContainerShadow: false,
        data, cellStyleRules: rules.map(([min, max], i) => ({ color: pal[i], min, max })),
      });
    };
    if (habitMode) {
      if (!habits.length) return note(el, `No habit names found in the daily notes of this ${period}.`);
      for (const h of habits) {
        const runLen = Array(nDays).fill(0);
        for (let i = 0; i < nDays;) {
          if (h.status[i] !== "Done") { i++; continue; }
          let j = i; while (j < nDays && h.status[j] === "Done") j++;
          if (j - i >= CONFIG.streakAt) for (let k = i; k < j; k++) runLen[k] = j - i;
          i = j;
        }
        const data = [];
        days.forEach((d, di) => {
          if (h.status[di] === "Done") data.push({ date: d.ds, value: runLen[di] ? 3 : 2, summary: runLen[di] ? `Done · ${runLen[di]}-day streak` : "Done" });
          else if (h.status[di] === "Undone") data.push({ date: d.ds, value: 1, summary: "Undone" });
        });
        const emoji = (CONFIG.habitEmoji.find(([re]) => re.test(h.name)) || [])[1];
        el.createEl("h4", { text: `// ${h.name}${emoji ? " " + emoji : ""} //` });
        draw(`${h.done} done · ${h.undone} undone${h.rate !== null ? " · " + Math.round(h.rate * 100) + "%" : ""}`, data, HABIT_PALETTES[(h.slot - 1) % HABIT_PALETTES.length], [[1, 2], [2, 3], [3, 99]]);
      }
    } else {
      if (!projects.length) return note(el, `No project-linked activities this ${period}.`);
      projects.forEach((p, i) => {
        const data = [];
        days.forEach((d, di) => {
          if (p.byDay[di] > 0) data.push({ date: d.ds, value: p.byDay[di], summary: `${fmtMin(p.byDay[di])} · ${p.cntDay[di]} ${p.cntDay[di] === 1 ? "activity" : "activities"}` });
        });
        const activeDays = p.byDay.filter((m) => m > 0).length;
        el.createEl("h4", { text: `// ${p.display} //` });
        draw(`${fmtMin(p.minutes)} · ${p.count} ${p.count === 1 ? "activity" : "activities"} · ${activeDays} ${activeDays === 1 ? "day" : "days"}`, data, PROJECT_PALETTES[i % PROJECT_PALETTES.length], [[1, 30], [30, 60], [60, 99999]]);
      });
    }
  }

  else {
    await dv.paragraph("⚠️ Call this script with `{ chart: \"sleep\" }`, `{ chart: \"habits\" }`, `{ chart: \"activity\" }`, `{ chart: \"wheel\" }`, `{ chart: \"habit-heat\" }`, `{ chart: \"project-heat\" }` or `{ chart: \"months\" }`.");
  }
} catch (e) {
  console.error(e);
  await dv.paragraph(`⚠️ Could not render the ${kind} chart: ${e.message}`);
}