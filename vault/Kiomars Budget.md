---
cssclasses:
  - wide
  - hide-properties
  - hide-inline-title
---

```dataviewjs
// --- KIOMARS MONEY DESK — OBSIDIAN BRIDGE ---
// Edit this note only if the file paths change.
const filePath = "07 - System/04 - Scripts/Budget/Kiomars-Budget.html";
const dataFilePath = "07 - System/04 - Scripts/Budget/Kiomars-budget-data.json";
const iframeHeight = "900px";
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

    async function readBudgetData() {
        const dataFile = app.vault.getAbstractFileByPath(dataFilePath);
        if (!dataFile) return null;
        try {
            const raw = await app.vault.read(dataFile);
            return JSON.parse(raw);
        } catch (e) {
            console.error("Kiomars Money Desk: failed to parse budget-data.json", e);
            return null;
        }
    }

    async function writeBudgetData(payload) {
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

        if (event.data.type === "AELVYN_BUDGET_READY") {
            const saved = await readBudgetData();
            if (saved) {
                iframeEl.contentWindow.postMessage({ type: "AELVYN_BUDGET_LOAD", payload: saved }, "*");
            }
        } else if (event.data.type === "AELVYN_BUDGET_SAVE") {
            try {
                await writeBudgetData(event.data.payload);
            } catch (e) {
                console.error("Kiomars Money Desk: vault write failed", e);
                iframeEl.contentWindow.postMessage({ type: "AELVYN_BUDGET_SAVE_ERROR" }, "*");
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
