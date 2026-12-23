---
cssclasses:
  - wide
  - hide-properties
  - hide-inline-title
---

```dataviewjs
// --- KIOMARS SHELF — OBSIDIAN BRIDGE ---
// Edit this note only if the file paths change.
const filePath = "07 - System/04 - Scripts/Shelf/Kiomars-Shelf.html";
const iframeHeight = "880px";
// --------------------------------------------

const file = app.vault.getAbstractFileByPath(filePath);
if (!file) {
    dv.paragraph(`⚠️ **Error:** Could not find \`${filePath}\` in your vault. Please check the file path.`);
} else {
    const content = await app.vault.read(file);
    const blob = new Blob([content], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    const iframeEl = dv.el("iframe", "", {
        attr: {
            src: url,
            style: `width: 100%; height: ${iframeHeight}; border: none; border-radius: 12px; overflow: hidden; background: transparent;`
        }
    });

    // ---------- Image resolution (local vault files -> blob URLs) ----------
    const blobUrlCache = new Map();

    function cleanImageTarget(raw) {
        let s = String(raw ?? "").trim();
        if (!s) return "";
        if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
            s = s.slice(1, -1).trim();
        }
        // [[target|alt]] or ![[target|alt]]
        let m = s.match(/^!?\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/);
        if (m) return m[1].trim();
        // ![alt](target)
        m = s.match(/^!\[[^\]]*\]\(\s*<?([^)>\s]+)>?(?:\s+["'][^"']*["'])?\s*\)$/);
        if (m) return m[1].trim();
        return s;
    }

    function firstImageTarget(text) {
        if (!text) return "";
        // Skip YAML frontmatter so only body images are considered.
        const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
        // ![alt](target)
        let m = body.match(/!\[[^\]]*\]\(\s*<?([^)>\s]+)>?(?:\s+["'][^"']*["'])?\s*\)/);
        if (m) return m[1].trim();
        // ![[target|alt]] or ![[target]]
        m = body.match(/!\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/);
        return m ? m[1].trim() : "";
    }

    function mimeFromPath(p) {
        const ext = String(p || "").split(".").pop().toLowerCase();
        return ({
            png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
            webp: "image/webp", gif: "image/gif", svg: "image/svg+xml",
            bmp: "image/bmp", avif: "image/avif", ico: "image/x-icon"
        })[ext] || "application/octet-stream";
    }

    async function toBlobUrl(file) {
        if (!file || !file.path) return "";
        if (blobUrlCache.has(file.path)) return blobUrlCache.get(file.path);
        try {
            const bin = await app.vault.readBinary(file);
            const url = URL.createObjectURL(new Blob([bin], { type: mimeFromPath(file.path) }));
            blobUrlCache.set(file.path, url);
            return url;
        } catch (e) {
            return "";
        }
    }

    function resolveVaultFile(target, sourcePath) {
        const raw = String(target ?? "").trim();
        if (!raw) return null;

        let t = raw;
        try { t = decodeURIComponent(t); } catch (e) { /* keep raw */ }
        const normalized = t.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");

        // 1. Obsidian link resolution (attachments, shortest paths, wikilinks)
        if (app.metadataCache && app.metadataCache.getFirstLinkpathDest) {
            for (const candidate of [raw, t, normalized]) {
                const dest = app.metadataCache.getFirstLinkpathDest(candidate, sourcePath || "");
                if (dest) return dest;
            }
        }

        // 2. Exact vault path
        let dest = app.vault.getAbstractFileByPath(normalized);
        if (dest) return dest;

        // 3. Relative to the referencing note
        if (sourcePath && sourcePath.includes("/")) {
            const folder = sourcePath.slice(0, sourcePath.lastIndexOf("/"));
            const parts = (folder + "/" + normalized).split("/");
            const stack = [];
            for (const part of parts) {
                if (!part || part === ".") continue;
                if (part === "..") stack.pop();
                else stack.push(part);
            }
            dest = app.vault.getAbstractFileByPath(stack.join("/"));
            if (dest) return dest;
        }

        // 4. Basename match anywhere in the vault
        const base = normalized.split("/").pop();
        const matches = app.vault.getFiles().filter(f => f.name === base || f.basename === base);
        return matches.length ? matches[0] : null;
    }

    async function resolveImage(raw, sourcePath) {
        const target = cleanImageTarget(raw);
        if (!target) return "";
        // Already browser-usable (remote URL, data URI, blob URL)
        if (/^(https?:|data:|blob:)/i.test(target)) return target;
        const file = resolveVaultFile(target, sourcePath);
        if (!file) return "";
        return await toBlobUrl(file);
    }

    // ---------- Collect all Reference notes ----------
    async function collectReferences() {
        // Exclude system folders and hidden folders
        const EXCLUDED_PREFIXES = [
            "07 - System/",
            ".obsidian/",
            ".trash/",
            ".copilot/",
            ".opencode/",
        ];

        const files = app.vault.getMarkdownFiles().filter(f => {
            if (f.path.includes("/.")) return false;
            return !EXCLUDED_PREFIXES.some(prefix => f.path.startsWith(prefix));
        });

        const refs = [];

        for (const file of files) {
            const fm = app.metadataCache.getFileCache(file)?.frontmatter;
            if (!fm) continue;
            // Accept both "Reference" and "reference"
            const typeVal = String(fm["Type"] ?? fm["type"] ?? "").trim().toLowerCase();
            if (typeVal !== "reference") continue;

            let text = "";
            try {
                text = await app.vault.cachedRead(file);
            } catch (e) {
                continue;
            }

            // Case-insensitive frontmatter getter
            const fmGet = (key) => {
                if (!fm) return undefined;
                if (fm[key] !== undefined) return fm[key];
                const hit = Object.keys(fm).find(k => k.toLowerCase() === String(key).toLowerCase());
                return hit ? fm[hit] : undefined;
            };

            const linkName = v => {
                if (v == null) return "";
                if (typeof v === "object") {
                    const raw = v.display ?? v.path ?? v.file ?? "";
                    return String(raw).split("/").pop().replace(/\.md$/i, "").trim();
                }
                const s = String(v);
                const m = s.match(/\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/);
                const base = m ? m[1] : s;
                return base.split("/").pop().replace(/\.md$/i, "").trim();
            };

            // Resolve cover (frontmatter) or first body image to a URL the iframe can load.
            let cover = await resolveImage(fmGet("cover"), file.path);
            let firstImage = "";
            if (!cover) {
                firstImage = await resolveImage(firstImageTarget(text), file.path);
            }

            refs.push({
                path: file.path,
                title: file.basename,
                format: String(fmGet("Format") ?? ""),
                cover,
                firstImage,
                author: linkName(fmGet("author")),
                artist: linkName(fmGet("artist")),
                creator: linkName(fmGet("creator")),
                developer: linkName(fmGet("developer")),
                publisher: linkName(fmGet("publisher")),
                year: String(fmGet("year") ?? ""),
                releaseYear: String(fmGet("release-year") ?? ""),
                runtime: String(fmGet("runtime") ?? ""),
                seasons: String(fmGet("seasons") ?? ""),
                episodes: String(fmGet("episodes") ?? ""),
                pages: String(fmGet("pages") ?? ""),
                platform: String(fmGet("platform") ?? ""),
                rating: String(fmGet("rating") ?? ""),
                referenceStatus: String(fmGet("reference-status") ?? "unprocessed")
            });
        }

        return refs;
    }

    const messageHandler = async (event) => {
        if (event.source !== iframeEl.contentWindow || !event.data) return;

        if (event.data.type === "AELVYN_SHELF_READY") {
            const refs = await collectReferences();
            iframeEl.contentWindow.postMessage({ type: "AELVYN_SHELF_LOAD", payload: { refs } }, "*");
        } else if (event.data.type === "AELVYN_SHELF_REFRESH") {
            const refs = await collectReferences();
            iframeEl.contentWindow.postMessage({ type: "AELVYN_SHELF_LOAD", payload: { refs } }, "*");
        } else if (event.data.type === "AELVYN_SHELF_OPEN") {
            const file = app.vault.getAbstractFileByPath(event.data.path);
            if (file) {
                app.workspace.openLinkText(file.path, "", false);
            }
        }
    };

    window.addEventListener("message", messageHandler);

    const cleanupObserver = new MutationObserver(() => {
        if (!document.body.contains(iframeEl)) {
            window.removeEventListener("message", messageHandler);
            cleanupObserver.disconnect();
            for (const u of blobUrlCache.values()) {
                try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ }
            }
            blobUrlCache.clear();
            try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
        }
    });
    cleanupObserver.observe(document.body, { childList: true, subtree: true });
}
```