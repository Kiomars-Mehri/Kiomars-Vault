---
Type: Knowledge
Format:
Domain:
categories:
  - Knowledge
Parent:
Knowledge-Status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - concept
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Concept name"));
if (!name) { return; }
await tp.file.rename(name);
const statuses = ["Seed", "Developing", "Evergreen", "Needs-Review"];
const status = (await tp.system.suggester(statuses, statuses, false, "Status")) ?? statuses[0];
const file = tp.config.target_file;
tp.hooks.on_all_templates_executed(async () => {
  await app.fileManager.processFrontMatter(file, fm => { fm["Knowledge-Status"] = status; });
});
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Definition

%% col-break:b:primary %%

###### Why It Matters

- 
- 

%% col-end %%

---

## I. One-Line Definition

> 

---

## II. Explanation in My Own Words

- 

---

## III. Why It Matters

- 

---

## IV. Examples

- 

---

## V. Connections

- Related concepts:
    
- Feeds into (Matrix / hub):
    
- Contradicts / tensions:
    

---

## VI. Counterpoints & Limits

- 

---

## VII. Source

- 

---

## VIII. Questions to Explore

1. 
2. 

---

## IX. Recall

- Explain it without looking:
    
- 
