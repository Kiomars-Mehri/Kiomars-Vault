---
Type: Academic
Format: Class-Lecture
Domain: 
- ♣Mind
categories:
  - Psychology
Parent:
Teacher: "[[]]"
Academic-Level:
Academic-Year:
Lecture-Number:
Academic-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - psychology
tags:
---
<%*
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

###### Concept & Definition

%% col-break:b:primary %%

###### Key Theorists

%% col-end %%

---
### Theory / Model

### Key Studies
| Study | Researcher & Year | Method | Findings | Criticism |
| ----- | ----------------- | ------ | -------- | --------- |
|       |                   |        |          |           |

### Perspectives
| Perspective | How it explains this | Strengths | Limits |
| ----------- | -------------------- | --------- | ------ |
|             |                      |           |        |

### Diagram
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

### Real-World Application

### Evaluation
**Strengths:**
- 

**Limitations:**
- 

### Ethics & Validity

### Common Confusions

### Practice & Homework
- [ ] 

### Exam Hints
**Teacher said it will be on the exam:**
- 

**Stressed as important (repeated it, slowed down, "remember this", "pay attention here"):**
- 
