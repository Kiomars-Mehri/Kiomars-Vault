// KIOMARS — publish tool (maintainer only; runs on your computer with Node 18+, not inside Obsidian)
//
//   node "07 - System/04 - Scripts/Reset/publish.mjs" <repo-folder> <version> [--dry]
//
// Your vault is the source of truth. This copies the shipped parts of the vault (see rules.json) into
// <repo-folder>/vault/ — an exact mirror, same paths — then writes <repo-folder>/manifest.json
// (file list + SHA-256). Then you commit, tag and publish a GitHub release.
import fs from "fs";
import path from "path";
import crypto from "crypto";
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
const isExcluded = any(RULES.exclude || []), isSeed = any(RULES.seed || []), isStarter = any(RULES.starter || []);
const staticPrefix = (g) => { const segs = g.split("/"), out = []; for (const s of segs) { if (/[*]/.test(s)) break; out.push(s); } return out.join("/"); };
const walk = (abs) => { if (!fs.existsSync(abs)) return []; const st = fs.statSync(abs); if (st.isFile()) return [abs]; return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => e.name === ".git" ? [] : walk(path.join(abs, e.name))); };
const rel = (abs) => path.relative(VAULT, abs).split(path.sep).join("/");

/* 1. what the rules select */
const chosen = new Map();
for (const g of [...RULES.managed, ...(RULES.seed || []), ...(RULES.starter || [])]) {
  const match = rx(g);
  for (const f of walk(path.join(VAULT, staticPrefix(g)))) {
    const p = rel(f);
    if (match.test(p) && !(isExcluded(p) && !isSeed(p))) chosen.set(p, isSeed(p) ? "seed" : isStarter(p) ? "starter" : "managed");
  }
}
if (!chosen.size) die("No files matched rules.json — is this the right vault?");

/* 2. nothing may ship that the updater itself would refuse to install.
      `starter` files are the exception: they go into the first download and the mirror,
      but never into manifest.json, so the updater can never install or touch them. */
const refused = [...chosen.entries()].filter(([p, policy]) => policy !== "starter" && !ENGINE.isAllowed(p)).map(([p]) => p);
if (refused.length) die("rules.json selects files the updater is not allowed to install (fix rules.json or move the files):\n  " + refused.join("\n  "));

/* 3. never publish secrets */
const SECRETS = [[/calendar\.google\.com\/calendar\/ical\//, "private Google Calendar address"], [/ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/, "GitHub token"], [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"], [/AIza[0-9A-Za-z_-]{30,}/, "Google API key"], [/\bsk-[A-Za-z0-9_-]{20,}/, "API key (sk-…)"], [/xox[baprs]-[A-Za-z0-9-]{10,}/, "Slack token"]];
const leaks = [];
for (const p of chosen.keys()) { const t = fs.readFileSync(path.join(VAULT, p), "utf8"); for (const [r, what] of SECRETS) if (r.test(t)) leaks.push(`${p}  →  ${what}`); }
if (leaks.length) die("Possible secrets found — nothing was published:\n  " + leaks.join("\n  "));

/* 4. mirror + manifest */
const files = [...chosen.entries()].filter(([, policy]) => policy !== "starter").sort((a, b) => a[0].localeCompare(b[0])).map(([p, policy]) => {
  const buf = fs.readFileSync(path.join(VAULT, p));
  const e = { path: p, src: "vault/" + p, policy, sha256: crypto.createHash("sha256").update(buf).digest("hex") };
  if (p === "07 - System/04 - Scripts/Reset/Kiomars Config.md") e.id = "config";
  return e;
});
const mirror = path.join(REPO, "vault");
const stale = fs.existsSync(mirror) ? walk(mirror).map((f) => path.relative(mirror, f).split(path.sep).join("/")).filter((p) => !chosen.has(p)) : [];
const manifest = { name: "Kiomars Vault", schema: 2, version, minScript: RULES.minScript || "0.2.0", files, migrations: RULES.migrations || [] };

console.log(`\nVault:    ${VAULT}\nRepo:     ${REPO}\nVersion:  ${version}${DRY ? "   (dry run — nothing written)" : ""}\n`);
const count = (k) => [...chosen.values()].filter((v) => v === k).length;
console.log(`  ${chosen.size} files  (${count("managed")} managed, ${count("seed")} seed, ${count("starter")} starter, first download only)   ${stale.length} stale file(s) removed from the mirror`);
if (DRY) { for (const [p, policy] of [...chosen.entries()].sort((a, b) => a[0].localeCompare(b[0]))) console.log(`  ${policy.padEnd(8)} ${p}`); process.exit(0); }

for (const p of stale) fs.rmSync(path.join(mirror, p));
for (const p of chosen.keys()) { const to = path.join(mirror, p); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(VAULT, p), to); }
fs.mkdirSync(REPO, { recursive: true });
fs.writeFileSync(path.join(REPO, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n✓ Done. Next:\n    cd "${REPO}"\n    git add -A && git commit -m "v${version}" && git tag v${version} && git push && git push --tags\n  then on GitHub: Releases → Draft a new release → choose tag v${version} → Publish.\n`);
