// KIOMARS — publish tool (maintainer only; runs on your computer with Node 18+, not inside Obsidian)
//
//   node "07 - System/04 - Scripts/Reset/publish.mjs" <repo-folder> <version> [--dry]
//
// Your vault is the source of truth. This copies the shipped parts of the vault (see rules.json) into
// <repo-folder>/vault/ — an exact mirror, same paths — then writes <repo-folder>/manifest.json
// (file list + SHA-256). Then you commit, tag and publish a GitHub release.
//
//   managed  updated on every update (with a backup if you edited the file)
//   seed     installed once, never overwritten
//   starter  first download only — in the mirror, never in manifest.json
//   extras   bundled plugins/switches — in the first download, and in a separate manifest list an
//            update may apply without ever downgrading a plugin or turning one of your switches off
//   sanitize redacts only the PUBLISHED copy (keys, history); your vault is never modified
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { execFileSync } from "child_process";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VAULT = path.resolve(HERE, "..", "..", "..");                       // Reset -> 04 - Scripts -> 07 - System -> vault
const require = createRequire(import.meta.url);
const { rules: ENGINE } = require(path.join(HERE, "kiomars.js"));          // the updater's own safety rules: one copy only
const RULES = JSON.parse(fs.readFileSync(path.join(HERE, "rules.json"), "utf8"));

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const DRY = process.argv.includes("--dry");
const [repoArg, version] = args;
const die = (m) => { console.error("\n✗ " + m + "\n"); process.exit(1); };
if (!repoArg || !/^\d+\.\d+\.\d+$/.test(version || "")) die("Usage: node publish.mjs <repo-folder> <version like 0.2.0> [--dry]");
if (!fs.existsSync(path.join(VAULT, ".obsidian")) || !fs.existsSync(path.join(VAULT, "07 - System"))) die(`This does not look like your vault: ${VAULT}`);
const REPO = path.resolve(repoArg);

/* glob: ** = any depth, * = inside one folder level */
const rx = (g) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&")
  .replace(/\*\*\//g, "\u0001").replace(/\*\*/g, "\u0002").replace(/\*/g, "[^/]*")      // placeholders first, so the * inside .* is not rewritten again
  .replace(/\u0001/g, "(?:.*/)?").replace(/\u0002/g, ".*") + "$", "u");
const any = (list) => { const r = list.map(rx); return (p) => r.some((x) => x.test(p)); };
const isExcluded = any(RULES.exclude || []), isSeed = any(RULES.seed || []), isManaged = any(RULES.managed || []), isStarter = any(RULES.starter || []);
const walk = (abs) => {
  if (!fs.existsSync(abs)) return [];
  const st = fs.lstatSync(abs);
  if (st.isSymbolicLink()) return [];                    // never follow a link out of the vault
  if (st.isFile()) return [abs];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => e.name === ".git" ? [] : walk(path.join(abs, e.name)));
};
const rel = (abs) => path.relative(VAULT, abs).split(path.sep).join("/");

/* 1. what the rules select — seed beats managed beats starter, and exclude beats both */
const chosen = new Map();
for (const f of walk(VAULT)) {
  const p = rel(f);
  if (isSeed(p)) chosen.set(p, "seed");
  else if (isExcluded(p)) continue;
  else if (isManaged(p)) chosen.set(p, "managed");
  else if (isStarter(p)) chosen.set(p, "starter");
}
if (!chosen.size) die("No files matched rules.json — is this the right vault?");

/* 1a. bundled plugins and plugin switches ("extras"). They are ordinary starter files in the mirror,
       but they also get their own list in manifest.json: `files` stays limited to the paths an older
       updater already accepts, while the extras list can add a plugin or turn on a core plugin. */
const extraRules = Object.entries(RULES.extras || {}).map(([g, action]) => [rx(g), action]);
const extraAction = (p) => { let a = null; for (const [r, act] of extraRules) if (r.test(p)) a = act; return a; };
const extras = new Map();
for (const f of walk(VAULT)) {
  const p = rel(f), action = extraAction(p);
  if (!action || isExcluded(p)) continue;
  extras.set(p, action);
}
const extraDupes = [...extras.keys()].filter((p) => ["managed", "seed"].includes(chosen.get(p)));
if (extraDupes.length) die("rules.json lists these as both extras and managed/seed files (pick one):\n  " + extraDupes.join("\n  "));

/* 1b. folders that must survive the trip even when they hold no files.
      Git and zip both forget empty directories, so the mirror gets a .gitkeep marker
      (never shipped, never in the manifest) and pack.mjs adds the real folder entry. */
const cleanDir = (d) => typeof d === "string" && d && !d.startsWith(".") && !d.includes("\\")
  && !d.split("/").some((s) => !s || s === "." || s === "..");
const dirs = new Set();
const addParents = (p) => { const s = p.split("/"); for (let i = 1; i < s.length; i++) dirs.add(s.slice(0, i).join("/")); };
const wantedDirs = (RULES.directories || []).filter(cleanDir);
for (const d of wantedDirs) addParents(d), dirs.add(d);
for (const p of chosen.keys()) addParents(p);
for (const p of extras.keys()) addParents(p);
/* Every folder you keep (even a brand-new empty one) should reach the download, but tool caches never do. */
const SKIP_SCAN = [/^\./, /^07 - System\/copilot(?:\/|$)/, /^07 - System\/04 - Scripts\/Reset\/(?:Backups|Updates|dev)(?:\/|$)/, /(?:^|\/)node_modules(?:\/|$)/];
const scanDirs = (abs, r) => {
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (e.name === ".git") continue;
    const child = r ? r + "/" + e.name : e.name;
    if (SKIP_SCAN.some((re) => re.test(child))) continue;
    const a = path.join(abs, e.name);
    if (!fs.lstatSync(a).isDirectory()) continue;
    dirs.add(child);
    scanDirs(a, child);
  }
};
scanDirs(VAULT, "");
const dirHasFile = new Set([...chosen.keys()].map((p) => p.split("/").slice(0, -1).join("/")));
const dirHasChild = new Set([...dirs].map((d) => d.split("/").slice(0, -1).join("/")));
const keeps = [...dirs].filter((d) => !dirHasFile.has(d) && !dirHasChild.has(d));   // leaf folders that would otherwise vanish

/* 2. redact the published copies only. Your vault is the source of truth and is never edited. */
const sanitizers = Object.entries(RULES.sanitize || {}).map(([g, spec]) => [rx(g), spec]);
const dropAt = (o, d) => {
  const ks = d.split("."), last = ks.pop();
  const t = ks.reduce((x, k) => (x && typeof x === "object" ? x[k] : undefined), o);
  if (t && typeof t === "object") delete t[last];
};
const setAt = (o, d, v) => {
  const ks = d.split("."), last = ks.pop();
  let t = o;
  for (const k of ks) { if (!t[k] || typeof t[k] !== "object") t[k] = {}; t = t[k]; }
  t[last] = v;
};
const sanitize = (p, buf) => {
  const hit = sanitizers.find(([r]) => r.test(p));
  if (!hit) return buf;
  let o;
  try { o = JSON.parse(buf.toString("utf8")); } catch { die(`sanitize: ${p} is not valid JSON`); }
  const spec = hit[1];
  for (const d of spec.drop || []) dropAt(o, d);
  for (const d of spec.empty || []) setAt(o, d, "");
  for (const [d, v] of Object.entries(spec.set || {})) setAt(o, d, v);
  return Buffer.from(JSON.stringify(o, null, 2) + "\n");
};
const buffers = new Map();
for (const p of chosen.keys()) buffers.set(p, sanitize(p, fs.readFileSync(path.join(VAULT, p))));
for (const p of extras.keys()) if (!buffers.has(p)) buffers.set(p, sanitize(p, fs.readFileSync(path.join(VAULT, p))));

/* 3. nothing may ship that the updater itself would refuse to install.
      `starter` files are the exception: they go into the first download and the mirror,
      but never into manifest.json, so the updater can never install or touch them. */
const refused = [
  ...[...chosen.entries()].filter(([p, policy]) => policy !== "starter" && !ENGINE.isAllowed(p)).map(([p]) => p),
  ...[...extras.keys()].filter((p) => !ENGINE.isExtraAllowed(p))
];
if (refused.length) die("rules.json selects files the updater is not allowed to install (fix rules.json or move the files):\n  " + refused.join("\n  "));

/* 4. never publish secrets — checked on the redacted copies, not on your vault */
const SECRETS = [[/calendar\.google\.com\/calendar\/ical\//, "private Google Calendar address"], [/ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/, "GitHub token"], [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"], [/AIza[0-9A-Za-z_-]{30,}/, "Google API key"], [/\bsk-[A-Za-z0-9_-]{20,}/, "API key (sk-…)"], [/xox[baprs]-[A-Za-z0-9-]{10,}/, "Slack token"]];
const TEXT = /\.(json|md|base|txt|ya?ml)$/i, CODE = /\.(js|css|html)$/i;
const leaks = [];
for (const [p, buf] of buffers) {
  const t = buf.toString("utf8");
  if (TEXT.test(p)) {
    for (const [r, what] of SECRETS) if (r.test(t)) leaks.push(`${p}  →  ${what}`);
    if (t.includes("/home/")) leaks.push(`${p}  →  absolute home path`);
  } else if (CODE.test(p) && /calendar\.google\.com\/calendar\/ical\//.test(t)) {
    leaks.push(`${p}  →  private Google Calendar address`);
  }
}
if (leaks.length) die("Possible secrets found — nothing was published:\n  " + leaks.join("\n  "));

/* 5. mirror + manifest */
/* A bundled settings file (data.json) may refresh a user's copy only when that copy is still one of the
   defaults we shipped before. The release repo's history is exactly that list, so read the old blobs. */
const historicalHashes = (p, current) => {
  try {
    const rel = "vault/" + p;
    const commits = execFileSync("git", ["-C", REPO, "log", "--format=%H", "--", rel], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n").filter(Boolean);
    const seen = new Set();
    for (const c of commits) {
      let buf;
      try { buf = execFileSync("git", ["-C", REPO, "show", `${c}:${rel}`], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 20 * 1024 * 1024 }); } catch { continue; }
      const h = crypto.createHash("sha256").update(buf).digest("hex");
      if (h !== current) seen.add(h);
    }
    return [...seen];
  } catch { return []; }
};
const files = [...chosen.entries()].filter(([, policy]) => policy !== "starter").sort((a, b) => a[0].localeCompare(b[0])).map(([p, policy]) => {
  const buf = buffers.get(p);
  const e = { path: p, src: "vault/" + p, policy, sha256: crypto.createHash("sha256").update(buf).digest("hex") };
  if (p === "07 - System/04 - Scripts/Reset/Kiomars Config.md") e.id = "config";
  return e;
});
const extraList = [...extras.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([p, action]) => {
  const buf = buffers.get(p);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const e = { path: p, src: "vault/" + p, action, sha256 };
  if (action === "install" && p.endsWith("/data.json")) {
    const previous = historicalHashes(p, sha256);
    if (previous.length) e.previous = previous;   // older updaters ignore this field and keep the file, as before
  }
  return e;
});
/* empty leaf folders: the zip carries them as entries, and the manifest carries them so an UPDATE
   can recreate a missing one too. Top-level, so older updaters simply ignore it. */
const folderList = [...keeps].filter(cleanDir).sort();
const mirror = path.join(REPO, "vault");
const keepsAt = new Set(keeps.map((d) => d + "/.gitkeep"));
const stale = fs.existsSync(mirror) ? walk(mirror).map((f) => path.relative(mirror, f).split(path.sep).join("/")).filter((p) => !chosen.has(p) && !extras.has(p) && !keepsAt.has(p)) : [];
const manifest = { name: "Kiomars Vault", schema: 2, version, minScript: RULES.minScript || "0.2.0", files, ...(extraList.length ? { extras: extraList } : {}), ...(folderList.length ? { directories: folderList } : {}), migrations: RULES.migrations || [] };

console.log(`\nVault:    ${VAULT}\nRepo:     ${REPO}\nVersion:  ${version}${DRY ? "   (dry run — nothing written)" : ""}\n`);
const count = (k) => [...chosen.values()].filter((v) => v === k).length;
const cleaned = [...chosen.keys()].filter((p) => sanitizers.some(([r]) => r.test(p))).length;
console.log(`  ${chosen.size} files  (${count("managed")} managed, ${count("seed")} seed, ${count("starter")} starter, first download only)   ${cleaned} sanitized   ${stale.length} stale file(s) removed from the mirror`);
console.log(`  ${extras.size} bundled plugin/config file(s) in the update's "extras" (the first download gets them too)`);
console.log(`  ${wantedDirs.length} folder(s) always present in a download (${keeps.length} kept with a .gitkeep marker, never shipped)`);
if (DRY) {
  for (const [p, policy] of [...chosen.entries()].sort((a, b) => a[0].localeCompare(b[0]))) console.log(`  ${policy.padEnd(8)} ${p}`);
  for (const [p, action] of [...extras.entries()].sort((a, b) => a[0].localeCompare(b[0]))) console.log(`  extra/${action.padEnd(7)} ${p}`);
  process.exit(0);
}

for (const p of stale) fs.rmSync(path.join(mirror, p));
for (const d of dirs) fs.mkdirSync(path.join(mirror, d), { recursive: true });
for (const [p, buf] of buffers) { const to = path.join(mirror, p); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, buf); }
for (const d of keeps) fs.writeFileSync(path.join(mirror, d, ".gitkeep"), "");
fs.mkdirSync(REPO, { recursive: true });
fs.writeFileSync(path.join(REPO, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n✓ Done. Next:\n    cd "${REPO}"\n    git add -A && git commit -m "v${version}" && git tag v${version} && git push && git push --tags\n    node "${path.join(HERE, "pack.mjs")}" "${REPO}" ${version}\n  then on GitHub: Releases → Draft a new release → choose tag v${version} → attach the zip → Publish.\n`);
