---
Type:
Format:
Domain:
  - ♠Body
categories:
  - Training
Parent:
-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - training
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Technique / concept name"));
if (!name) { return; }
await tp.file.rename(name);
const statuses = ["Seed", "Learning", "Practiced", "Mastered", "Needs-Review"];
const status = (await tp.system.suggester(statuses, statuses, false, "Status")) ?? statuses[0];
const file = tp.config.target_file;
tp.hooks.on_all_templates_executed(async () => {
  await app.fileManager.processFrontMatter(file, fm => { fm["Training-status"] = status; });
});
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Core Idea

%% col-break:b:primary %%

###### Key Points

- 
- 
- 

%% col-end %%

---

## I. Overview

- What it is:
    
- Origin / system:
    
- Purpose:
    
- When to use it:
    

---

## II. Mechanics

### Stance & Positioning
- 

### Execution (step by step)
1. 
2. 
3. 

### Breathing & Timing
- 

### Body Mechanics (hips, weight, alignment)
- 

---

## III. Effects

- What it trains / develops:
    
- Targets / application:
    
- Physics / physiology behind it:
    

---

## IV. Variations

| Variation | Difference | When to use |
| --------- | ---------- | ----------- |
|           |            |             |
|           |            |             |

---

## V. Drills & Practice

| Drill | System | Effects | Time to do it |
| ----- | ------ | ------- | ------------- |
|       |        |         |               |
|       |        |         |               |
|       |        |         |               |

---

## VI. Common Mistakes
- 
- 
- 

### Fixes
- 

---

## VII. Counters & Applications
- 

### Combinations
1. 
2. 

---

## VIII. Conditioning & Preparation
- 

---

## IX. Diagram
<%*
const ea = app.plugins.plugins["obsidian-excalidraw-plugin"]?.ea;
const folder = "07 - System/08 - Excalidraw";
const filename = `${name}-diagram`;
const path = `${folder}/${filename}.excalidraw.md`;

if (ea && !app.vault.getAbstractFileByPath(path)) {
  ea.reset();
  await ea.create({ filename: filename, foldername: folder, onNewPane: false });
}
tR += `![[${path}|600]]`;
-%>

---

## X. Recall

- Explain it in my own words:
    
- Key cues to remember:
    
- Self-test questions:
    1. 
    2. 

- What I still don't understand:
    

---

## XI. Sources

- 
