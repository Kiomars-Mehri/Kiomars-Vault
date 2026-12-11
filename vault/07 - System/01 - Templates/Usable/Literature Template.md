---
Type: Academic
Format: Class-Lecture
Domain: 
- ♣Mind
categories:
  - Literature
Parent:
Teacher: "[[]]"
Academic-Level:
Academic-Year:
Lecture-Number:
Academic-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - literature
tags:
---
**<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Note name"));
if (!name) { return; }
await tp.file.rename(name);
const statuses = ["In-Progress", "Pending-Homework", "Pending-Review", "Completed"];
const status = (await tp.system.suggester(statuses, statuses, false, "Status")) ?? statuses[0];
const file = tp.config.target_file;
tp.hooks.on_all_templates_executed(async () => {
  await app.fileManager.processFrontMatter(file, fm => { fm["Academic-status"] = status; });
});
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Summary

%% col-break:b:primary %%

###### Themes

%% col-end %%

---
### Author & Context
**Author:**

**Period / Movement:**

**Historical context:**

### Characters
| Character | Role | Traits | Development |
| --------- | ---- | ------ | ----------- |
|           |      |        |             |

### Literary Devices
| Device | Example | Effect |
| ------ | ------- | ------ |
|        |         |        |

### Important Quotes
> 
> — chapter / page

### Analysis

### Character / Plot Map
<%*
const ea = app.plugins.plugins["obsidian-excalidraw-plugin"]?.ea;
const folder = "07 - System/08 - Excalidraw";
const filename = `${name}-map`;
const path = `${folder}/${filename}.excalidraw.md`;

if (ea && !app.vault.getAbstractFileByPath(path)) {
  ea.reset();
  await ea.create({ filename: filename, foldername: folder, onNewPane: false });
}
tR += `![[${path}|600]]`;
-%>

### Practice & Homework
- [ ] 

### Exam Hints
**Teacher said it will be on the exam:**
- 

**Stressed as important (repeated it, slowed down, "remember this", "pay attention here"):**
- 
