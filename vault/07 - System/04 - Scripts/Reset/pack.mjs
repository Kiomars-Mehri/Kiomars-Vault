// KIOMARS — release packer (maintainer only; runs on your computer with Node 18+, not inside Obsidian)
//
//   node "07 - System/04 - Scripts/Reset/pack.mjs" <repo-folder> <version> [out-file]
//
// Builds Kiomars-Vault-v<version>.zip from <repo-folder>/vault, with `vault/` at the zip root.
// Unlike a plain `zip -r vault`, this writes an explicit entry for every folder — including the
// empty ones (attachments, User folders, Charts) — so unzipping restores them. The .gitkeep
// markers that keep those folders in git are skipped and never appear in the download.
//
// No dependencies: uses Node's built-in zlib and a small ZIP writer.
import fs from "fs";
import path from "path";
import zlib from "zlib";

const die = (m) => { console.error("\n✗ " + m + "\n"); process.exit(1); };
const [repoArg, version, outArg] = process.argv.slice(2);
if (!repoArg || !/^\d+\.\d+\.\d+$/.test(version || "")) die("Usage: node pack.mjs <repo-folder> <version like 0.3.3> [out-file]");
const REPO = path.resolve(repoArg);
const VAULT = path.join(REPO, "vault");
if (!fs.existsSync(path.join(VAULT, "07 - System"))) die(`No vault folder inside ${REPO}`);
const OUT = path.resolve(outArg || path.join(path.dirname(REPO), `Kiomars-Vault-v${version}.zip`));

/* ---------- collect every folder and file ---------- */
const dirs = [], files = [];
function scan(abs, rel) {
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (e.name === ".git") continue;
    const r = rel + "/" + e.name, a = path.join(abs, e.name);
    const st = fs.lstatSync(a);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) { dirs.push(r + "/"); scan(a, r); }
    else if (e.name !== ".gitkeep") files.push({ name: r, abs: a });
  }
}
dirs.push("vault/");
scan(VAULT, "vault");

/* ---------- tiny ZIP writer (deflate + directory entries) ---------- */
const CRC_TABLE = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
const crc32 = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };

const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;   // fixed 2026-01-01, so identical trees give identical zips
const DOS_TIME = 0;
const UTF8 = 0x0800;                                      // names like 01.♦Future Matrix.md

const locals = [], centrals = [];
let offset = 0;
function addEntry(name, data, isDir) {
  const nameBuf = Buffer.from(name, "utf8");
  const crc = data.length ? crc32(data) : 0;
  let method = 0, body = Buffer.alloc(0);
  if (!isDir && data.length) {
    const packed = zlib.deflateRawSync(data, { level: 9 });
    method = packed.length < data.length ? 8 : 0;
    body = method === 8 ? packed : data;
  }

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);                 // version needed
  local.writeUInt16LE(UTF8, 6);               // flags
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(isDir ? 0 : data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, nameBuf, body);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);               // version made by
  central.writeUInt16LE(20, 6);               // version needed
  central.writeUInt16LE(UTF8, 8);
  central.writeUInt16LE(method, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(body.length, 20);
  central.writeUInt32LE(isDir ? 0 : data.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt16LE(0, 30);               // extra
  central.writeUInt16LE(0, 32);               // comment
  central.writeUInt16LE(0, 34);               // disk
  central.writeUInt16LE(0, 36);               // internal attrs
  central.writeUInt32LE(isDir ? 0x41ed0000 : 0x81a40000, 38);   // 0755 dir / 0644 file
  central.writeUInt32LE(offset, 42);
  centrals.push(central, nameBuf);

  offset += local.length + nameBuf.length + body.length;
}

const entries = [
  ...dirs.map((name) => ({ name, isDir: true })),
  ...files.map((f) => ({ name: f.name, isDir: false, abs: f.abs })),
].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

for (const e of entries) addEntry(e.name, e.isDir ? Buffer.alloc(0) : fs.readFileSync(e.abs), e.isDir);

const cd = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(cd.length, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, Buffer.concat([...locals, cd, end]));

const size = fs.statSync(OUT).size;
console.log(`\n✓ ${OUT}\n  ${files.length} files + ${dirs.length} folders = ${entries.length} zip entries · ${(size / 1048576).toFixed(2)} MiB`);
console.log(`  upload it to the v${version} release.`);
