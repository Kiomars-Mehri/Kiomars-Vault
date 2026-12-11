---
cssclasses:
  - wide
  - hide-properties
  - hide-inline-title
---

```dataviewjs
// --- CONFIGURATION ---
const filePath = "07 - System/04 - Scripts/Board/Kiomars-Board.html";
const dataFilePath = "07 - System/04 - Scripts/Board/Kiomars-board-data.json";
const orbitFolder = "03 - Orbit";
const iframeHeight = "880px";
// ---------------------

const DEFAULT_DATA = {
    focus: {"♠Body": [], "♦Future": [], "♣Mind": [], "♥Relationships": []},
    placement: {},
    appSettings: {theme: "dark", showCancelled: false, writeBack: true, showCaptions: true}
};

// The Domain property IS the suit + name, written like  ♠Body  (multitext in types.json).
// Everything below is keyed on that exact value, never on the bare English word.
const DOMAIN_SUITS = ["♠", "♦", "♣", "♥"];
const SUIT_NAMES = {"♠": "Body", "♦": "Future", "♣": "Mind", "♥": "Relationships"};
const DOMAIN_KEYS = ["♠Body", "♦Future", "♣Mind", "♥Relationships"];

// "♠Body", "♠ Body", "Body", "♠body" all collapse to "♠Body"
function canonicalDomain(v) {
    const s = String(v ?? "");
    const suit = DOMAIN_SUITS.find(x => s.includes(x));
    if (suit) return suit + SUIT_NAMES[suit];
    const lower = s.toLowerCase();
    const name = DOMAIN_KEYS.find(k => lower.includes(SUIT_NAMES[k[0]].toLowerCase()));
    return name || null;
}

// ---------- frontmatter helpers (the templates use mixed casing) ----------
const norm = v => String(v ?? "").trim().toLowerCase();

function fmGet(fm, key) {
    if (!fm) return undefined;
    if (fm[key] !== undefined) return fm[key];
    const hit = Object.keys(fm).find(k => k.toLowerCase() === String(key).toLowerCase());
    return hit ? fm[hit] : undefined;
}

const toArray = v => v == null ? [] : Array.isArray(v) ? v : [v];

function linkName(v) {
    if (v == null) return "";
    if (typeof v === "object") {
        const raw = v.display ?? v.path ?? v.file ?? "";
        return String(raw).split("/").pop().replace(/\.md$/i, "").trim();
    }
    const s = String(v);
    const m = s.match(/\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/);
    const base = m ? m[1] : s;
    return base.split("/").pop().replace(/\.md$/i, "").trim();
}

// ---------- body parsing ----------
function parseMilestones(text) {
    const lines = text.split("\n");
    const out = [];
    let inBlock = false;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const heading = line.match(/^\s{0,3}#{1,6}\s+(.*)$/);
        if (heading) {
            inBlock = /milestone|step/i.test(heading[1]);
            continue;
        }
        if (!inBlock) continue;
        if (/^\s*%%/.test(line) || /^\s*---\s*$/.test(line)) {
            inBlock = false;
            continue;
        }
        const box = line.match(/^\s*[-*]\s+\[([ xX])\]\s?(.*)$/);
        if (box) out.push({text: (box[2] || "").trim(), done: box[1].toLowerCase() === "x", line: i});
    }
    return out;
}

function parseTitle(text, fallback) {
    const m = text.match(/^\s{0,3}#\s+(.+)$/m);
    if (!m) return fallback;
    const cleaned = m[1].replace(/[♠♦♣♥]/g, "").trim();
    return cleaned || fallback;
}

function sectionText(text, name) {
    const lines = text.split("\n");
    const out = [];
    let on = false;
    for (const line of lines) {
        const heading = line.match(/^\s{0,3}#{1,6}\s+(.*)$/);
        if (heading) {
            on = new RegExp(name, "i").test(heading[1]);
            continue;
        }
        if (!on) continue;
        if (/^\s*%%/.test(line) || /^\s*---\s*$/.test(line)) break;
        out.push(line);
    }
    return tidy(out.join("\n"));
}

function afterLabel(text, label) {
    const lines = text.split("\n");
    const at = lines.findIndex(l => l.toLowerCase().includes(label.toLowerCase()));
    if (at < 0) return "";
    const rest = lines.slice(at + 1);
    const stop = rest.findIndex(l => /^\s*(\*\*[^*]+\*\*|#{1,6}\s)/.test(l));
    return tidy(rest.slice(0, stop < 0 ? rest.length : stop).join("\n"));
}

function tidy(s) {
    return String(s ?? "")
        .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a)
        .replace(/\*\*|__|`/g, "")
        .replace(/^\s*[-*]\s+/gm, "")
        .replace(/\n{2,}/g, "\n")
        .trim();
}

// ---------- rating -> chess piece ----------
function normalizeRating(v) {
    return String(v ?? "").toUpperCase().replace(/[^0-9AJQK]/g, "");
}

function pieceFor(rating, total) {
    const r = normalizeRating(rating);
    if (r === "A" || r === "1") return {piece: "ace"};
    if (/^(10|[2-9])$/.test(r)) return {piece: "pawn", steps: parseInt(r, 10)};
    if (r === "J" || r === "11") return {piece: "knight"};
    if (r === "Q" || r === "12") return {piece: "bishop"};
    if (r === "K" || r === "13") return {piece: "rook"};
    // no rating yet — infer from the milestone list so the board still reads
    if (total >= 2 && total <= 10) return {piece: "pawn", steps: total, inferred: true};
    if (total > 10) return {piece: total >= 20 ? "rook" : total >= 15 ? "bishop" : "knight", inferred: true};
    return {piece: "pawn", steps: Math.max(1, total), inferred: true};
}

// Domain is read from the note first (it is the suit). categories and Parent are
// only a fallback for notes that never had the property filled in.
// `tags` is deliberately NOT consulted: tags belong to flashcards, not to orbits.
function resolveDomain(fm) {
    const own = toArray(fmGet(fm, "Domain"))
        .map(v => typeof v === "object" ? linkName(v) : String(v ?? ""))
        .join(" ");
    const fromOwn = canonicalDomain(own);
    if (fromOwn) return fromOwn;

    const hay = [
        ...toArray(fmGet(fm, "categories")),
        fmGet(fm, "Parent")
    ].map(v => typeof v === "object" ? linkName(v) : String(v ?? "")).join(" ");

    return canonicalDomain(hay);
}

const STATUS_MAP = {
    planned: "planned",
    active: "active",
    "on-hold": "on-hold",
    "on hold": "on-hold",
    onhold: "on-hold",
    hold: "on-hold",
    paused: "on-hold",
    completed: "completed",
    complete: "completed",
    done: "completed",
    cancelled: "cancelled",
    canceled: "cancelled"
};

// ---------- the Orbit notes are the source of truth ----------
async function collectOrbits() {
    const files = app.vault.getMarkdownFiles().filter(f =>
        f.path.startsWith(orbitFolder + "/") && !f.path.includes("/.")
    );

    const orbits = [];

    for (const file of files) {
        const fm = app.metadataCache.getFileCache(file)?.frontmatter;
        if (!fm) continue;
        if (norm(fmGet(fm, "Type")) !== "orbit") continue;

        let text = "";
        try {
            text = await app.vault.cachedRead(file);
        } catch (e) {
            continue;
        }

        const milestones = parseMilestones(text).filter(m => m.text);
        const total = milestones.length;
        const done = milestones.filter(m => m.done).length;

        const rating = normalizeRating(fmGet(fm, "Rating"));
        const {piece, steps, inferred} = pieceFor(rating, total);
        if (piece === "ace") continue;

        const resolvedDomain = resolveDomain(fm);
        const domain = resolvedDomain || "♠Body";
        const rawStatus = norm(fmGet(fm, "Orbit-Status")).replace(/\s+/g, "-");
        orbits.push({
            path: file.path,
            name: file.basename,
            title: parseTitle(text, file.basename),
            domain,
            noDomain: !resolvedDomain,
            rating,
            piece,
            steps: steps ?? 0,
            inferred: !!inferred,
            mismatch: piece === "pawn" && steps !== total,
            status: STATUS_MAP[rawStatus] ?? "planned",
            parent: linkName(fmGet(fm, "Parent")) || null,
            categories: toArray(fmGet(fm, "categories")).map(v => typeof v === "object" ? linkName(v) : String(v)).filter(Boolean),
            created: String(fmGet(fm, "DATE") ?? ""),
            modified: file.stat?.mtime ?? 0,
            milestones,
            done,
            total,
            objective: sectionText(text, "objective"),
            completion: afterLabel(text, "what completion looks like")
        });
    }

    return orbits;
}

// ---------- the JSON state file ----------
async function readData() {
    const file = app.vault.getAbstractFileByPath(dataFilePath);
    if (!file) return null;
    try {
        return JSON.parse(await app.vault.read(file));
    } catch (e) {
        console.error("AELVYN Board: could not parse board-data.json", e);
        return null;
    }
}

async function writeData(payload) {
    const json = JSON.stringify(payload ?? DEFAULT_DATA, null, 2);
    const file = app.vault.getAbstractFileByPath(dataFilePath);
    if (file) await app.vault.modify(file, json);
    else await app.vault.create(dataFilePath, json);
}

async function processFile(file, fn) {
    if (typeof app.vault.process === "function") return app.vault.process(file, fn);
    const before = await app.vault.read(file);
    const after = fn(before);
    if (after !== before) await app.vault.modify(file, after);
    return after;
}

function patchFrontmatter(text, patch) {
    const head = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!head) return text;
    let body = head[1];
    for (const [key, value] of Object.entries(patch)) {
        const safe = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp("^(" + safe + "\\s*:)[^\\n]*$", "m");
        if (re.test(body)) body = body.replace(re, "$1 " + value);
        else body = body.replace(/\s*$/, "") + "\n" + key + ": " + value;
    }
    return text.replace(head[0], "---\n" + body + "\n---");
}

// ---------- mount the board ----------
const htmlFile = app.vault.getAbstractFileByPath(filePath);
if (!htmlFile) {
    dv.paragraph(`⚠️ **Error:** Could not find \`${filePath}\` in your vault. Please check the file path.`);
} else {
    const html = await app.vault.read(htmlFile);
    const blobUrl = URL.createObjectURL(new Blob([html], {type: "text/html"}));

    const iframeEl = dv.el("iframe", "", {
        attr: {
            src: blobUrl,
            style: `width:100%;height:${iframeHeight};border:none;border-radius:12px;overflow:hidden;background:transparent;display:block;`
        }
    });

    const pushState = async () => {
        const [orbits, data] = await Promise.all([collectOrbits(), readData()]);
        iframeEl.contentWindow.postMessage({
            type: "AELVYN_STRAT_LOAD",
            payload: {
                orbits,
                data: data ?? DEFAULT_DATA,
                meta: {orbitFolder, count: orbits.length, at: Date.now()}
            }
        }, "*");
    };

    const messageHandler = async (event) => {
        if (event.source !== iframeEl.contentWindow || !event.data) return;

        if (event.data.type === "AELVYN_STRAT_READY") {
            await pushState();
        } else if (event.data.type === "AELVYN_STRAT_REFRESH") {
            await pushState();
        } else if (event.data.type === "AELVYN_STRAT_SAVE") {
            await writeData(event.data.payload);
        } else if (event.data.type === "AELVYN_STRAT_PATCH_NOTE") {
            const file = app.vault.getAbstractFileByPath(event.data.path);
            if (!file) return;
            await processFile(file, text => patchFrontmatter(text, event.data.patch || {}));
            await pushState();
        } else if (event.data.type === "AELVYN_STRAT_TICK") {
            const file = app.vault.getAbstractFileByPath(event.data.path);
            if (!file) return;
            const index = Number(event.data.index);
            const done = !!event.data.done;
            await processFile(file, text => {
                const item = parseMilestones(text).filter(m => m.text)[index];
                if (!item) return text;
                const lines = text.split("\n");
                lines[item.line] = lines[item.line].replace(/\[[ xX]\]/, done ? "[x]" : "[ ]");
                return lines.join("\n");
            });
            await pushState();
        }
    };

    window.addEventListener("message", messageHandler);

    const cleanupObserver = new MutationObserver(() => {
        if (!document.body.contains(iframeEl)) {
            window.removeEventListener("message", messageHandler);
            URL.revokeObjectURL(blobUrl);
            cleanupObserver.disconnect();
        }
    });
    cleanupObserver.observe(document.body, {childList: true, subtree: true});
}
```
