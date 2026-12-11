---
cssclasses:
  - wide
  - hide-properties
  - hide-inline-title
---

```dataviewjs
// --- CONFIGURATION ---
const filePath = "07 - System/04 - Scripts/Calendar/Kiomars-Calendar.html";
const dataFilePath = "07 - System/04 - Scripts/Calendar/Kiomars-calendar-data.json";
const iframeHeight = "800px";
// ---------------------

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

    async function readCalendarData() {
        const dataFile = app.vault.getAbstractFileByPath(dataFilePath);
        if (!dataFile) return null;
        try {
            const raw = await app.vault.read(dataFile);
            return JSON.parse(raw);
        } catch (e) {
            console.error("Aelvyn Calendar: failed to parse calendar-data.json", e);
            return null;
        }
    }

    async function writeCalendarData(payload) {
        const json = JSON.stringify(payload, null, 2);
        const dataFile = app.vault.getAbstractFileByPath(dataFilePath);
        if (dataFile) {
            await app.vault.modify(dataFile, json);
        } else {
            await app.vault.create(dataFilePath, json);
        }
    }

    const messageHandler = async (event) => {
        if (event.source !== iframeEl.contentWindow || !event.data) return;

        if (event.data.type === "AELVYN_CAL_READY") {
            const saved = await readCalendarData();
            if (saved) {
                iframeEl.contentWindow.postMessage({ type: "AELVYN_CAL_LOAD", payload: saved }, "*");
            }
        } else if (event.data.type === "AELVYN_CAL_SAVE") {
            await writeCalendarData(event.data.payload);
        } else if (event.data.type === "AELVYN_CAL_REQUEST_GOOGLE_SYNC") {
            try {
                const { requestUrl } = require("obsidian");
                const response = await requestUrl({ url: event.data.url, method: "GET" });
                iframeEl.contentWindow.postMessage({ type: "AELVYN_CAL_GOOGLE_ICS", icsText: response.text }, "*");
            } catch (e) {
                console.error("Aelvyn Calendar: Google sync failed", e);
                iframeEl.contentWindow.postMessage({ type: "AELVYN_CAL_GOOGLE_ERROR", message: e.message || "request failed" }, "*");
            }
        }
    };

    window.addEventListener("message", messageHandler);

    const cleanupObserver = new MutationObserver(() => {
        if (!document.body.contains(iframeEl)) {
            window.removeEventListener("message", messageHandler);
            cleanupObserver.disconnect();
        }
    });
    cleanupObserver.observe(document.body, { childList: true, subtree: true });
}
```