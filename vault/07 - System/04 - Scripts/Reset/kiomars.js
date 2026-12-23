/* =====================================================================
   KIOMARS — update & reset   (a QuickAdd "user script")
   Lives in:  07 - System/04 - Scripts/Reset/

   One command, one menu:
     Check for updates          pull the latest release (this script can update itself too)
     Reset calendar settings    settings only; events, todos and the study log stay
     Reset vault config         rewrites the "Kiomars Config" note with the defaults
     Restore system files…      put shipped files back (backup first)
     Restore from a backup…     undo an update or a reset
     Status                     what is installed and which files you edited
     Self-update ON / OFF       let releases replace the files in this Reset folder

   What a release may touch (and nothing else, ever):
     Kiomars Board.md · Kiomars Calendar.md · Kiomars Budget.md · Kiomars Shelf.md · the 5 system notes in 04 - Matrix ·
     07 - System / 01 - Templates (Permanent, Usable) · 02 - Bases (the 4 matrix bases) ·
     03 - Charts · 04 - Scripts · 05 - Prompts (root files) · .obsidian/snippets (*.css) ·
     .obsidian/hotkeys.json and workspace(s).json (seeded once, then yours — an update may offer a newer copy) ·
     bundled plugins and the core/community plugin switches, through the manifest's `extras` list ·
     the missing empty folders listed in the manifest's `directories` list (creating a folder never
     writes a file inside it)
   Extras are additive only: a plugin file is written only when it is missing (your installed
   version and its settings are never overwritten), a core switch is only turned ON (never off),
   and a community plugin is only enabled when it is being installed for the first time.
   Optional changes are never applied silently: when a release brings a newer bundled plugin
   setting (data.json), hotkeys or workspace layout, the update lists them and you tick the ones
   you want. Your current copy is backed up first.
   Never, whatever a release says:
     00, 01, 02, 03, 05, 06, 99 · every "User" folder and User.css · the calendar, budget and board data files ·
     06 - Assets, 07 - Attachments, Excalidraw, Copilot · themes, app settings, your plugin switches, .trash …
   ===================================================================== */

const SCRIPT_VERSION = "0.3.0";
const DEFAULT_REPO = "Kiomars-Mehri/Kiomars-Vault";                      // owner/name of the public repository
const RESET_DIR = "07 - System/04 - Scripts/Reset";
const STATE_PATH = `${RESET_DIR}/state.json`;
const CAL_DIR = "07 - System/04 - Scripts/Calendar";
const CAL_NAMES = ["Kiomars-calendar-data.json", "Aelvyn-calendar-data.json"];
const CAL_DEFAULTS = {timeFormat: "24", theme: "dark", hourHeight: 60, weekStart: "sunday"};
const POMO_DEFAULTS = {focus: 25, short: 5, long: 15, cycles: 4, autoStart: false, sound: true, dailyGoal: 120, prompt: true};
const KEEP_BACKUPS = 8;
const OPTIONAL_SEEDS = new Set([".obsidian/hotkeys.json", ".obsidian/workspace.json", ".obsidian/workspaces.json"]);
const isSettingsFile = (p) => /^\.obsidian\/plugins\/[^/]+\/data\.json$/.test(p);

/* ---------------------------------------------------------------------
   THE SAFETY RULES — hard-coded on purpose. A manifest cannot widen them.
   --------------------------------------------------------------------- */
const SUITS = "\\u2660\\u2663\\u2665\\u2666";                           // ♠ ♣ ♥ ♦
const ZONES = [
  {name: "board note", re: /^Kiomars Board\.md$/},
  {name: "calendar note", re: /^Kiomars Calendar\.md$/},
  {name: "budget note", re: /^Kiomars Budget\.md$/},
  {name: "shelf note", re: /^Kiomars Shelf\.md$/},
  {name: "system matrix notes", re: new RegExp(`^04 - Matrix/(00\\.Board Matrix|01\\.[${SUITS}][^/]+ Matrix)\\.md$`, "u")},
  {name: "templates", re: /^07 - System\/01 - Templates\/(Permanent|Usable)\/.+\.md$/},
  {name: "matrix bases", re: new RegExp(`^07 - System/02 - Bases/01\\.[${SUITS}][^/]+ Matrix\\.base$`, "u")},
  {name: "charts", re: /^07 - System\/03 - Charts\/.+/},
  {name: "scripts", re: /^07 - System\/04 - Scripts\/.+/},
  {name: "prompts", re: /^07 - System\/05 - Prompts\/[^/]+$/},
  {name: "snippets", re: /^\.obsidian\/snippets\/[^/]+\.css$/},
  {name: "hotkeys", re: /^\.obsidian\/hotkeys\.json$/},
  {name: "workspace", re: /^\.obsidian\/workspaces?\.json$/}
];
const ALLOWED_EXT = new Set(["md", "css", "html", "json", "js", "mjs", "cjs", "base", "svg", "txt", "yml", "yaml", "csv"]);
const DENY = [
  (segs) => segs.some((s) => s.toLowerCase() === "user"),                                 // every User folder
  (segs) => segs[segs.length - 1].toLowerCase() === "user.css",
  (segs) => /calendar-data\.json$/i.test(segs[segs.length - 1]),                          // the calendar's data
  (segs) => /budget-data\.json$/i.test(segs[segs.length - 1]),                            // the budget's data
  (segs) => /board-data\.json$/i.test(segs[segs.length - 1]),                             // the board's data
  (segs, p) => p.startsWith(RESET_DIR + "/Backups/") || p.startsWith(RESET_DIR + "/Updates/") || p === STATE_PATH,
  (segs) => segs[0] === ".obsidian" && !["snippets", "hotkeys.json", "workspace.json", "workspaces.json"].includes(segs[1]),  // plugins, themes, app settings …
  (segs) => [".trash", ".copilot", ".opencode"].includes(segs[0]),
  (segs) => /^(00|01 - Knowledge|02 - Inkstone|03 - Orbit|05 - Academic|06 - References|99)$/.test(segs[0])
];
function isAllowed(p) {
  if (typeof p !== "string" || !p || p.startsWith("/") || p.includes("\\") || p.includes("\0")) return false;
  const segs = p.split("/");
  if (segs.some((s) => !s || s === "." || s === "..")) return false;
  if (!ALLOWED_EXT.has(p.split(".").pop().toLowerCase())) return false;
  if (DENY.some((f) => f(segs, p))) return false;
  return ZONES.some((z) => z.re.test(p));
}
/* The narrow second door for `manifest.extras`: the two plugin-switch files and plugin root files.
   It is separate from isAllowed on purpose, so an ordinary manifest `file` still cannot touch .obsidian. */
const EXTRA_ZONES = [
  /^\.obsidian\/core-plugins\.json$/,
  /^\.obsidian\/community-plugins\.json$/,
  /^\.obsidian\/plugins\/[^/]+\/[^/]+$/
];
function isExtraAllowed(p) {
  if (typeof p !== "string" || !p || p.startsWith("/") || p.includes("\\") || p.includes("\0")) return false;
  const segs = p.split("/");
  if (segs.some((s) => !s || s === "." || s === "..")) return false;
  if (!ALLOWED_EXT.has(p.split(".").pop().toLowerCase())) return false;
  if (segs.some((s) => s.toLowerCase() === "user")) return false;
  return segs[0] === ".obsidian" && EXTRA_ZONES.some((re) => re.test(p));
}
/* An empty folder is safe to create anywhere as long as it is a normal, visible, relative path.
   Directory creation never writes a file, so the hard file rules above stay exactly as they are. */
function cleanDir(d) {
  return typeof d === "string" && d && !d.startsWith(".") && !d.startsWith("/") && !d.includes("\\") && !d.includes("\0")
    && !d.split("/").some((s) => !s || s === "." || s === "..");
}

module.exports = async (params) => {
  const {app, quickAddApi: qa, obsidian} = params;
  const ad = app.vault.adapter;
  const notice = (m) => { try { new obsidian.Notice(m); } catch (e) { console.log(m); } };

  /* ---------------------------- small helpers ---------------------------- */
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const sha = async (buf) => hex(await crypto.subtle.digest("SHA-256", buf));
  const stamp = () => { const d = new Date(), z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`; };
  const semver = (v) => String(v).replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const cmp = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
  const dirOf = (p) => p.split("/").slice(0, -1).join("/");
  async function ensureDir(dir) {
    let cur = "";
    for (const seg of (dir || "").split("/").filter(Boolean)) { cur = cur ? cur + "/" + seg : seg; if (!(await ad.exists(cur))) await ad.mkdir(cur); }
  }
  async function writeBin(path, buf) { await ensureDir(dirOf(path)); await ad.writeBinary(path, buf); }
  async function readJSON(path, fallback) { try { return (await ad.exists(path)) ? JSON.parse(await ad.read(path)) : fallback; } catch (e) { return fallback; } }
  async function writeJSON(path, obj) { await ensureDir(dirOf(path)); await ad.write(path, JSON.stringify(obj, null, 2)); }
  async function hashOf(path) { return (await ad.exists(path)) ? sha(await ad.readBinary(path)) : null; }
  const isSelf = (p) => p.startsWith(RESET_DIR + "/");
  const isScript = (p) => /\.(m?js|cjs)$/i.test(p);

  /* ------------------------------ GitHub ------------------------------ */
  const okRepo = (r) => /^[\w.-]+\/[\w.-]+$/.test(r);
  const okTag = (t) => /^v?\d+\.\d+\.\d+$/.test(t);
  const rawUrl = (repo, tag, src) => `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(tag)}/${src.split("/").map(encodeURIComponent).join("/")}`;
  async function latestTag(repo) {
    const r = await obsidian.requestUrl({url: `https://api.github.com/repos/${repo}/releases/latest`, headers: {Accept: "application/vnd.github+json"}, throw: false});
    if (r.status === 404) throw new Error("No release has been published for this repository yet.");
    if (r.status !== 200) throw new Error(`GitHub answered ${r.status}. Try again later.`);
    const tag = r.json && r.json.tag_name;
    if (!okTag(tag)) throw new Error("The latest release has an unexpected tag name: " + tag);
    return tag;
  }
  async function getBuf(repo, tag, src) {
    const r = await obsidian.requestUrl({url: rawUrl(repo, tag, src), throw: false});
    if (r.status !== 200) throw new Error(`Could not download ${src} (HTTP ${r.status}).`);
    return r.arrayBuffer;
  }
  async function getManifest(repo, tag) {
    const m = JSON.parse(new TextDecoder().decode(await getBuf(repo, tag, "manifest.json")));
    if (!m || m.schema !== 2 || !okTag(m.version) || !Array.isArray(m.files)) throw new Error("The release manifest is in a format this script does not understand. Update the script by hand from the repository.");
    if (m.minScript && cmp(SCRIPT_VERSION, m.minScript) < 0) throw new Error(`This release needs script version ${m.minScript} or newer (you have ${SCRIPT_VERSION}). Copy kiomars.js from the repository by hand once.`);
    for (const f of m.files) {
      if (!f || typeof f.path !== "string" || typeof f.src !== "string" || !["managed", "seed"].includes(f.policy) || !/^[a-f0-9]{64}$/.test(f.sha256 || ""))
        throw new Error("The manifest has a malformed entry: " + JSON.stringify(f));
    }
    if (m.extras !== undefined) {
      if (!Array.isArray(m.extras)) throw new Error("The manifest's extras list is malformed.");
      for (const e of m.extras) {
        if (!e || typeof e.path !== "string" || typeof e.src !== "string" || !["enable", "addIds", "install"].includes(e.action) || !/^[a-f0-9]{64}$/.test(e.sha256 || ""))
          throw new Error("The manifest has a malformed extra: " + JSON.stringify(e));
        if (e.previous !== undefined && (!Array.isArray(e.previous) || e.previous.some((h) => !/^[a-f0-9]{64}$/.test(h))))
          throw new Error("The manifest has a malformed extra history: " + JSON.stringify(e));
      }
    }
    if (m.directories !== undefined && (!Array.isArray(m.directories) || m.directories.some((d) => typeof d !== "string")))
      throw new Error("The manifest's directory list is malformed.");
    return m;
  }

  /* ------------------------------ state ------------------------------ */
  const loadState = () => readJSON(STATE_PATH, null);
  const saveState = (s) => writeJSON(STATE_PATH, s);
  async function firstRun() {
    const repo = ((await qa.inputPrompt("GitHub repository (owner/name)", DEFAULT_REPO, DEFAULT_REPO)) || "").trim();
    if (!okRepo(repo)) {
      await qa.infoDialog("Kiomars", "Enter the repository as owner/name, for example  octocat/kiomars-vault.\n\nThe default is " + DEFAULT_REPO + " — press OK to use it.");
      return null;
    }
    return {repo, version: null, tag: null, files: {}, migrations: [], lastCheck: null, selfUpdate: true};
  }

  /* ----------------------------- backups ----------------------------- */
  let backupRoot = null;
  async function newBackupRoot() {                       // every backup gets its own folder, even within the same second
    const base = `${RESET_DIR}/Backups/${stamp()}`;
    let root = base, i = 2;
    while (await ad.exists(root)) root = `${base}-${String(i++).padStart(2, "0")}`;
    return root;
  }
  async function backupFile(relPath) {
    if (!(await ad.exists(relPath))) return;
    if (!backupRoot) backupRoot = await newBackupRoot();
    await writeBin(`${backupRoot}/${relPath}`, await ad.readBinary(relPath));
  }
  async function pruneBackups() {
    const root = `${RESET_DIR}/Backups`;
    if (!(await ad.exists(root))) return;
    const dirs = (await ad.list(root)).folders.slice().sort();
    for (const d of dirs.slice(0, Math.max(0, dirs.length - KEEP_BACKUPS))) await ad.rmdir(d, true);
  }

  /* -------------------------- the update plan -------------------------- */
  async function buildPlan(manifest, state) {
    const plan = [], refused = [];
    for (const f of manifest.files) {
      if (!isAllowed(f.path)) { refused.push(f.path); continue; }
      const exists = await ad.exists(f.path);
      const local = exists ? await hashOf(f.path) : null;
      const rec = state.files[f.path];
      let action;
      if (!exists) action = "add";
      else if (local === f.sha256) action = "adopt";                                   // identical already
      else if (f.policy === "seed") action = "keep";                                   // seeds are never overwritten
      else if (rec && local === rec.sha256) action = "update";                         // untouched since install
      else if (rec && (rec.sha256 === f.sha256 || rec.ack === f.sha256)) action = "keep-edited";
      else action = "conflict";                                                        // you edited it AND upstream changed (or unknown origin)
      if (isSelf(f.path) && !state.selfUpdate && ["add", "update", "conflict"].includes(action) && exists) action = "skip-self";
      plan.push({file: f, path: f.path, action});
    }
    plan.sort((a, b) => Number(isSelf(a.path)) - Number(isSelf(b.path)));            // the Reset folder goes last
    return {plan, refused};
  }

  /* ------------------------- empty folders from the manifest ------------------------- */
  async function buildDirPlan(manifest) {
    const list = Array.isArray(manifest.directories) ? manifest.directories : [];
    const plan = [];
    for (const d of list) {
      if (!cleanDir(d)) continue;                    // no absolute paths, no "..", no hidden tool folders
      if (!(await ad.exists(d))) plan.push(d);       // a file with the same name is left alone
    }
    return plan;
  }

  /* --------------------- extras: bundled plugins + switches --------------------- */
  const EXTRA_ACTIONS = new Set(["enable", "addIds", "install"]);
  async function buildExtrasPlan(repo, tag, manifest) {
    const list = Array.isArray(manifest.extras) ? manifest.extras : [];
    const plan = [];
    for (const e of list) {
      if (!EXTRA_ACTIONS.has(e.action) || !isExtraAllowed(e.path)) { plan.push({extra: e, action: "refused"}); continue; }
      const exists = await ad.exists(e.path);
      if (e.action === "install") {
        if (!exists) { plan.push({extra: e, action: "add"}); continue; }
        const localHash = await hashOf(e.path);
        if (localHash === e.sha256) plan.push({extra: e, action: "adopt"});                       // already this release's copy
        else if (Array.isArray(e.previous) && e.previous.includes(localHash)) plan.push({extra: e, action: "replace"});  // untouched shipped default: safe to refresh
        else plan.push({extra: e, action: "keep"});                                                // edited by you: never overwrite
        continue;
      }
      if (!exists) { plan.push({extra: e, action: "add"}); continue; }
      let local;
      try { local = JSON.parse(await ad.read(e.path)); } catch { local = undefined; }
      if (e.action === "enable" && (!local || typeof local !== "object" || Array.isArray(local))) { plan.push({extra: e, action: "skip"}); continue; }
      if (e.action === "addIds" && !Array.isArray(local)) { plan.push({extra: e, action: "skip"}); continue; }
      const buf = await getBuf(repo, tag, e.src);
      if ((await sha(buf)) !== e.sha256) throw new Error(`Checksum mismatch for ${e.src}. Update cancelled, nothing was changed.`);
      const inc = JSON.parse(new TextDecoder().decode(buf));
      if (e.action === "enable") {
        const needs = Object.entries(inc).some(([k, v]) => v === true && local[k] !== true);
        plan.push({extra: e, action: needs ? "merge" : "adopt", buf});
      } else {
        if (!Array.isArray(inc)) throw new Error(`The release's ${e.path} is not a list. Update cancelled, nothing was changed.`);
        const ids = [];
        for (const id of inc) {
          if (typeof id !== "string" || local.includes(id)) continue;
          if (await ad.exists(`.obsidian/plugins/${id}`)) continue;      // a plugin you removed on purpose stays off
          ids.push(id);
        }
        plan.push({extra: e, action: ids.length ? "merge" : "adopt", buf, ids});
      }
    }
    return plan;
  }

  /* ------------------- optional changes you may want ------------------- */
  // Some files are deliberately yours: hotkeys, workspace layouts and plugin settings. An update
  // never swaps them on its own, but a newer release copy may be worth taking. These are offered
  // as a checklist; anything ticked is backed up first and then replaced.
  async function buildOptional(plan, extras, state) {
    const seeds = [], settings = [];
    for (const p of plan) {
      if (p.action !== "keep" || !OPTIONAL_SEEDS.has(p.path)) continue;
      const rec = state.files[p.path];
      if (rec && rec.sha256 === p.file.sha256) continue;          // the release still ships the copy you installed
      const local = await hashOf(p.path);
      if (local === p.file.sha256) continue;                      // already identical
      seeds.push({item: p, untouched: !!rec && local === rec.sha256});
    }
    for (const e of extras) {
      if (e.action !== "keep" || !isSettingsFile(e.extra.path)) continue;   // only edited settings are offered
      settings.push({item: e});
    }
    return {seeds, settings};
  }
  function optionalLabels(optional) {
    const labels = [], pick = new Map();
    const add = (label, data) => { labels.push(label); pick.set(label, data); };
    for (const s of optional.seeds) {
      const what = s.item.path === ".obsidian/hotkeys.json" ? "Hotkeys"
        : s.item.path === ".obsidian/workspace.json" ? "Workspace layout" : "Saved workspaces";
      add(`${what} — new in this release, yours ${s.untouched ? "untouched" : "edited"}`, {kind: "seed", ...s});
    }
    for (const s of optional.settings) {
      const id = s.item.extra.path.split("/")[2] || s.item.extra.path;
      add(`Plugin settings: ${id} — the release version differs from yours`, {kind: "settings", ...s});
    }
    return {labels, pick};
  }
  async function reviewOptional(plan, extras, state, upToDate) {
    if (!state.version || upToDate) return {available: 0, chosen: 0};   // only while applying a real update
    const optional = await buildOptional(plan, extras, state);
    const {labels, pick} = optionalLabels(optional);
    if (!labels.length) return {available: 0, chosen: 0};
    const chosen = (await qa.checkboxPrompt(labels, [], "Optional changes — tick what you want (backed up first)")) || [];
    let count = 0;
    for (const label of chosen) {
      const hit = pick.get(label);
      if (!hit) continue;
      if (hit.kind === "seed") hit.item.action = "update";       // backed up like any other update
      else hit.item.action = "replace";                          // extras already back up "replace"
      count++;
    }
    return {available: labels.length, chosen: count};
  }

  async function runUpdate(state) {
    notice("Checking for updates…");
    const tag = await latestTag(state.repo);
    const manifest = await getManifest(state.repo, tag);
    const extras = await buildExtrasPlan(state.repo, tag, manifest);
    const extrasNow = extras.filter((e) => ["add", "merge", "replace"].includes(e.action));
    const extraRefused = extras.filter((e) => e.action === "refused").map((e) => e.extra.path);
    const folders = await buildDirPlan(manifest);
    const upToDate = state.version && cmp(manifest.version, state.version) <= 0;
    if (upToDate && !extrasNow.length && !folders.length) {
      if (extraRefused.length) { await qa.infoDialog("Kiomars — update refused", "This release wants to write where the script does not allow:\n\n" + extraRefused.slice(0, 15).join("\n") + (extraRefused.length > 15 ? "\n…" : "") + "\n\nNothing was changed."); return; }
      await qa.infoDialog("Kiomars", `You are up to date (version ${state.version}).`);
      state.lastCheck = new Date().toISOString(); await saveState(state); return;
    }
    const {plan, refused} = await buildPlan(manifest, state);
    const refusedAll = refused.concat(extraRefused);
    if (refusedAll.length) { await qa.infoDialog("Kiomars — update refused", "This release wants to write where the script does not allow:\n\n" + refusedAll.slice(0, 15).join("\n") + (refusedAll.length > 15 ? "\n…" : "") + "\n\nNothing was changed."); return; }

    const by = (a) => plan.filter((p) => p.action === a);
    const conflicts = by("conflict");
    let replace = [];
    if (conflicts.length) replace = (await qa.checkboxPrompt(conflicts.map((c) => c.path), [], "Changed by you and by this release — tick the ones to replace")) || [];   // tick the ones to REPLACE
    const keepMine = conflicts.filter((c) => !replace.includes(c.path));
    const optional = await reviewOptional(plan, extras, state, upToDate);
    const toWrite = plan.filter((p) => p.action === "add" || p.action === "update" || (p.action === "conflict" && replace.includes(p.path)));
    const extrasToWrite = extras.filter((e) => ["add", "merge", "replace"].includes(e.action));
    const selfFiles = toWrite.filter((p) => isSelf(p.path));
    const summary = [
      upToDate ? `Version ${manifest.version} (current) — only the bundled plugins/switches are missing` : `Version ${state.version || "(new install)"}  →  ${manifest.version}`, ``,
      `New files:         ${by("add").length}`,
      `Updated files:     ${by("update").length}`,
      `Replaced (yours):  ${replace.length}   — backed up first`,
      `Kept as yours:     ${keepMine.length + by("keep-edited").length}`,
      `Already current:   ${by("adopt").length + by("keep").length}`,
      `New empty folders: ${folders.length}`,
      `New plugin/config: ${extrasToWrite.length}   (plugins only if missing, switches only on, settings only if untouched or ticked above)`,
      optional.available ? `Optional changes:  ${optional.chosen} of ${optional.available} taken   (you chose in the checklist; backed up first)` : "",
      ``,
      `Script files in this update: ${toWrite.filter((p) => isScript(p.path)).length}  (they run inside Obsidian — you trust this repository)`,
      selfFiles.length ? `This update also replaces the updater itself (${selfFiles.length} file(s) in the Reset folder).` : (by("skip-self").length ? `Updater self-update is OFF: ${by("skip-self").length} Reset file(s) skipped.` : "")
    ].filter((l) => l !== "").join("\n");
    if (!(await qa.yesNoPrompt("Apply this update?", summary))) { notice("Update cancelled. Nothing was changed."); return; }

    // phase 1 — download and verify EVERYTHING before touching the vault
    const incoming = new Map();
    for (const p of toWrite.concat(keepMine)) {
      const buf = await getBuf(state.repo, tag, p.file.src);
      if ((await sha(buf)) !== p.file.sha256) throw new Error(`Checksum mismatch for ${p.file.src}. Update cancelled, nothing was changed.`);
      incoming.set(p.path, buf);
    }
    for (const e of extrasToWrite) {
      const buf = e.buf || await getBuf(state.repo, tag, e.extra.src);
      if ((await sha(buf)) !== e.extra.sha256) throw new Error(`Checksum mismatch for ${e.extra.src}. Update cancelled, nothing was changed.`);
      incoming.set(e.extra.path, buf);
    }
    for (const p of selfFiles.filter((x) => x.path.endsWith("/kiomars.js"))) {            // never install an updater that cannot even be parsed
      try { new Function("module", "exports", "require", new TextDecoder().decode(incoming.get(p.path))); }
      catch (e) { throw new Error("The new updater has a syntax error, so it was NOT installed and nothing was changed: " + e.message); }
    }
    for (const p of selfFiles.filter((x) => x.path.endsWith("/rules.json"))) JSON.parse(new TextDecoder().decode(incoming.get(p.path)));

    // phase 2 — backups, then writes (the Reset folder is last)
    backupRoot = null;
    for (const p of toWrite) await backupFile(p.path);
    for (const e of extrasToWrite) if (e.action === "merge" || e.action === "replace") await backupFile(e.extra.path);
    for (const d of folders) await ensureDir(d);
    for (const p of toWrite) await writeBin(p.path, incoming.get(p.path));
    for (const p of keepMine) await writeBin(`${RESET_DIR}/Updates/${manifest.version}/${p.path}`, incoming.get(p.path));
    for (const e of extrasToWrite) {
      const p = e.extra.path, buf = incoming.get(p);
      if (e.action === "add" || e.action === "replace") { await writeBin(p, buf); continue; }
      let local;
      try { local = JSON.parse(await ad.read(p)); } catch { continue; }       // changed to invalid JSON meanwhile: leave it alone
      if (e.extra.action === "enable") {
        const inc = JSON.parse(new TextDecoder().decode(buf));
        if (!inc || typeof inc !== "object" || Array.isArray(inc) || !local || typeof local !== "object" || Array.isArray(local)) continue;
        for (const [k, v] of Object.entries(inc)) if (v === true) local[k] = true;   // only ever turn switches ON
      } else {
        if (!Array.isArray(local)) continue;
        for (const id of e.ids || []) if (!local.includes(id)) local.push(id);
      }
      await ensureDir(dirOf(p));
      await ad.write(p, JSON.stringify(local, null, 2) + "\n");
    }

    for (const p of plan) {
      if (["add", "update", "adopt"].includes(p.action) || (p.action === "conflict" && replace.includes(p.path))) state.files[p.path] = {sha256: p.file.sha256, version: manifest.version};
      else if (p.action === "conflict") state.files[p.path] = Object.assign({sha256: null}, state.files[p.path], {ack: p.file.sha256});
    }
    state.version = manifest.version; state.tag = tag; state.lastCheck = new Date().toISOString();
    await saveState(state);
    await runMigrations(manifest, state);
    await pruneBackups();
    await qa.infoDialog("Kiomars", `Updated to ${manifest.version}.` +
      (selfFiles.length ? `\n\nThe updater itself changed. Close this and run the Kiomars command again (restart Obsidian if the old version still opens).\nIf the new updater ever misbehaves, your previous copy is in ${backupRoot}.` : "") +
      (extrasToWrite.length ? `\n\n${extrasToWrite.length} bundled plugin/config item(s) were applied. If a new plugin does not appear, turn it on in Settings → Community plugins.` : "") +
      (folders.length ? `\n\n${folders.length} missing empty folder(s) were created (attachments, User folders, Charts…).` : "") +
      (upToDate && extrasToWrite.length ? "" : `\n\nTurn the CSS snippets off and on (Settings → Appearance) to see style changes.`) +
      (backupRoot && !selfFiles.length ? `\n\nBackup: ${backupRoot}` : "") +
      (keepMine.length ? `\n\nNew versions of ${keepMine.length} file(s) you edited are in ${RESET_DIR}/Updates/${manifest.version}/ for you to merge by hand.` : "") +
      (by("skip-self").length ? `\n\nUpdater self-update is OFF: ${by("skip-self").length} file(s) in the Reset folder were skipped. Turn it on in the menu and update again when you are ready.` : ""));
  }

  /* ---------------------------- migrations ---------------------------- */
  // Opt-in, previewed and backed up — because they touch YOUR notes, they only ever run after you say yes.
  async function runMigrations(manifest, state) {
    for (const m of manifest.migrations || []) {
      if (state.migrations.includes(m.id) || m.action !== "renameProperty" || !m.from || !m.to) continue;
      const folders = (m.folders || []).filter((f) => typeof f === "string" && f && !f.includes("..") && !f.startsWith("/") && !f.startsWith(".obsidian"));
      const files = app.vault.getMarkdownFiles().filter((f) => folders.some((d) => f.path.startsWith(d + "/")) && (((app.metadataCache.getFileCache(f) || {}).frontmatter || {})[m.from] !== undefined));
      if (!files.length) { state.migrations.push(m.id); continue; }
      if (!(await qa.yesNoPrompt("Optional tidy-up of your notes", `${m.description || "Rename a property"}\n\n"${m.from}" → "${m.to}" in ${files.length} note(s) under ${folders.join(", ")}.\nThose notes are backed up first. Do it now?`))) continue;
      backupRoot = null;
      for (const f of files) { await backupFile(f.path); await app.fileManager.processFrontMatter(f, (fm) => { if (m.from in fm) { fm[m.to] = fm[m.from]; delete fm[m.from]; } }); }
      state.migrations.push(m.id); await saveState(state);
    }
  }

  /* ------------------------------ resets ------------------------------ */
  async function findCalendarData() {
    for (const n of CAL_NAMES) if (await ad.exists(`${CAL_DIR}/${n}`)) return `${CAL_DIR}/${n}`;
    return null;
  }
  async function resetCalendar() {
    const path = await findCalendarData();
    if (!path) { await qa.infoDialog("Kiomars", `Could not find the calendar data file in ${CAL_DIR}. Open the calendar once so it creates it, then try again.`); return; }
    const keepGoogle = await qa.yesNoPrompt("Keep your Google calendar address?", "Resetting calendar settings restores the defaults (theme, hour height, week start, focus-clock lengths, study goal).\n\nYour events, tasks and study log are NOT touched.\n\nKeep the saved Google Calendar address? (Yes = keep it, No = forget it)");
    if (!(await qa.yesNoPrompt("Reset calendar settings?", `File: ${path}\n\nA backup is made first.`))) return;
    const data = await readJSON(path, null);
    if (!data || typeof data !== "object") { await qa.infoDialog("Kiomars", "The calendar data file could not be read as JSON. Nothing was changed."); return; }
    backupRoot = null; await backupFile(path);
    const old = data.appSettings || {};
    data.appSettings = Object.assign({}, CAL_DEFAULTS, {googleIcsUrl: keepGoogle ? (old.googleIcsUrl || "") : "", googleLastSync: keepGoogle ? (old.googleLastSync || "") : ""}, {pomodoro: Object.assign({}, POMO_DEFAULTS)});
    await writeJSON(path, data);
    await qa.infoDialog("Kiomars", "Calendar settings were reset.\n\nEvents, tasks and the study log are exactly as they were.\nClose and reopen the calendar tab to load the defaults." + (backupRoot ? `\n\nBackup: ${backupRoot}` : ""));
  }
  async function resetConfig(state) {
    if (!state.tag) { await qa.infoDialog("Kiomars", "Run an update first so the script knows which release to take the defaults from."); return; }
    const manifest = await getManifest(state.repo, state.tag);
    const f = manifest.files.find((x) => x.id === "config");
    if (!f || !isAllowed(f.path)) { await qa.infoDialog("Kiomars", "This release has no (allowed) config note."); return; }
    if (!(await qa.yesNoPrompt("Reset vault config?", `${f.path} will be rewritten with the defaults. A backup is made first.`))) return;
    const buf = await getBuf(state.repo, state.tag, f.src);
    if ((await sha(buf)) !== f.sha256) throw new Error("Checksum mismatch for the config note. Nothing was changed.");
    backupRoot = null; await backupFile(f.path); await writeBin(f.path, buf);
    state.files[f.path] = {sha256: f.sha256, version: state.version}; await saveState(state);
    await qa.infoDialog("Kiomars", "Config note restored to the defaults." + (backupRoot ? `\n\nBackup: ${backupRoot}` : ""));
  }
  async function restoreSystemFiles(state) {
    if (!state.tag) { await qa.infoDialog("Kiomars", "Nothing is installed yet. Run an update first."); return; }
    const manifest = await getManifest(state.repo, state.tag);
    const {plan, refused} = await buildPlan(manifest, state);
    if (refused.length) { await qa.infoDialog("Kiomars", "Refused: the manifest points outside the allowed places."); return; }
    const off = plan.filter((p) => p.file.policy === "managed" && p.action !== "adopt");
    if (!off.length) { await qa.infoDialog("Kiomars", "All system files already match the installed release."); return; }
    const labels = off.map((p) => `${p.path}${p.action === "add" ? "  (missing)" : "  (edited)"}`);
    const picked = (await qa.checkboxPrompt(labels, [])) || [];
    const chosen = off.filter((p) => picked.includes(`${p.path}${p.action === "add" ? "  (missing)" : "  (edited)"}`));
    if (!chosen.length) return;
    const bufs = new Map();
    for (const p of chosen) { const b = await getBuf(state.repo, state.tag, p.file.src); if ((await sha(b)) !== p.file.sha256) throw new Error(`Checksum mismatch for ${p.file.src}. Nothing was changed.`); bufs.set(p.path, b); }
    backupRoot = null;
    for (const p of chosen) await backupFile(p.path);
    for (const p of chosen) { await writeBin(p.path, bufs.get(p.path)); state.files[p.path] = {sha256: p.file.sha256, version: state.version}; }
    await saveState(state);
    await qa.infoDialog("Kiomars", `Restored ${chosen.length} file(s) to version ${state.version}.` + (backupRoot ? `\n\nYour previous copies are in ${backupRoot}` : ""));
  }
  async function restoreBackup(state) {
    const root = `${RESET_DIR}/Backups`;
    const folders = (await ad.exists(root)) ? (await ad.list(root)).folders.sort().reverse() : [];
    if (!folders.length) { await qa.infoDialog("Kiomars", "There are no backups yet."); return; }
    const pick = await qa.suggester(folders.map((f) => f.split("/").pop()), folders);
    if (!pick) return;
    const files = [];
    const walk = async (dir) => { const l = await ad.list(dir); l.files.forEach((f) => files.push(f)); for (const s of l.folders) await walk(s); };
    await walk(pick);
    // a backup may hold your notes (from a tidy-up) or the calendar data file, so it is allowed to restore anything the script itself wrote — but never plugins, themes, or hidden app files
    const rels = files.map((f) => f.slice(pick.length + 1)).filter((r) => r && !r.startsWith("/") && r.split("/").every((s) => s && s !== "..") &&
      ALLOWED_EXT.has(r.split(".").pop().toLowerCase()) && (!r.startsWith(".obsidian/") || r.startsWith(".obsidian/snippets/")));
    if (!rels.length) { await qa.infoDialog("Kiomars", "That backup is empty."); return; }
    if (!(await qa.yesNoPrompt("Restore this backup?", `${rels.length} file(s) from ${pick.split("/").pop()} will be put back.\nWhat they replace is backed up first.\n\n` + rels.slice(0, 12).join("\n") + (rels.length > 12 ? "\n…" : "")))) return;
    backupRoot = null;
    for (const r of rels) await backupFile(r);
    for (const r of rels) await writeBin(r, await ad.readBinary(`${pick}/${r}`));
    for (const r of rels) if (state.files[r]) state.files[r].sha256 = await hashOf(r);
    await saveState(state);
    await qa.infoDialog("Kiomars", `Restored ${rels.length} file(s).` + (backupRoot ? `\n\nThe versions they replaced are in ${backupRoot}` : ""));
  }
  async function showStatus(state) {
    const edited = [];
    for (const [p, rec] of Object.entries(state.files)) { const h = await hashOf(p); if (h && rec.sha256 && h !== rec.sha256) edited.push(p); }
    await qa.infoDialog("Kiomars — status", [
      `Script:         ${SCRIPT_VERSION}`, `Installed:      ${state.version || "—"}  (${state.tag || "no tag"})`, `Repository:     ${state.repo}`,
      `Self-update:    ${state.selfUpdate ? "ON" : "OFF"}`, `Last check:     ${state.lastCheck || "never"}`, `Tracked files:  ${Object.keys(state.files).length}`,
      `Edited by you:  ${edited.length}` + (edited.length ? "\n  " + edited.join("\n  ") : "")
    ].join("\n"));
  }

  /* ------------------------------- menu ------------------------------- */
  let state = await loadState();
  if (!state) { state = await firstRun(); if (!state) return; await saveState(state); }
  if (state.selfUpdate === undefined) state.selfUpdate = true;
  const choice = await qa.suggester(
    ["Check for updates", "Reset calendar settings", "Reset vault config", "Restore system files…", "Restore from a backup…", "Status", `Updater self-update: ${state.selfUpdate ? "ON (click to turn off)" : "OFF (click to turn on)"}`],
    ["update", "resetCal", "resetCfg", "restore", "backup", "status", "toggleSelf"]);
  try {
    if (choice === "update") await runUpdate(state);
    else if (choice === "resetCal") await resetCalendar();
    else if (choice === "resetCfg") await resetConfig(state);
    else if (choice === "restore") await restoreSystemFiles(state);
    else if (choice === "backup") await restoreBackup(state);
    else if (choice === "status") await showStatus(state);
    else if (choice === "toggleSelf") { state.selfUpdate = !state.selfUpdate; await saveState(state); notice(`Updater self-update is now ${state.selfUpdate ? "ON" : "OFF"}.`); }
  } catch (e) {
    console.error(e);
    await qa.infoDialog("Kiomars — stopped", String(e && e.message ? e.message : e));
  }
};
// the publish tool and the tests read the very same safety rules, so there is only one copy to keep right
module.exports.rules = {isAllowed, isExtraAllowed, ZONES, RESET_DIR, SCRIPT_VERSION};
