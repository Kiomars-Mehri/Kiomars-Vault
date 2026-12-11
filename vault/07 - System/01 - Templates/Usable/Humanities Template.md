---
Type: Academic
Format: Class-Lecture
Domain:
  - ♣Mind
categories:
Parent:
Teacher: "[[]]"
Academic-Level:
Academic-Year:
Lecture-Number:
Academic-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - humanities
Tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Note name"));
if (!name) { return; }
await tp.file.rename(name);
const subjects = ["History", "Geography", "Economics", "Politics"];
const subject = await tp.system.suggester(subjects, subjects, false, "Subject");
if (!subject) { return; }
const statuses = ["In-Progress", "Pending-Homework", "Pending-Review", "Completed"];
const status = (await tp.system.suggester(statuses, statuses, false, "Status")) ?? statuses[0];
const file = tp.config.target_file;
tp.hooks.on_all_templates_executed(async () => {
  await app.fileManager.processFrontMatter(file, fm => {
    fm["Academic-status"] = status;
    fm.categories = [subject];
    fm.cssclasses = ["academic", subject.toLowerCase()];
  });
});
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Overview

%% col-break:b:primary %%

###### Key Terms

%% col-end %%

---
<%*
const extra = {
  History: `### Timeline
| Date | Event | Significance |
| ---- | ----- | ------------ |
|      |       |              |

### Causes & Consequences
**Causes:**
- 

**Consequences:**
- 

### Key Figures
- 
`,
  Geography: `### Location & Region

### Physical & Human Factors
**Physical:**
- 

**Human:**
- 

### Data & Statistics
| Place / Item | Measure | Value |
| ------------ | ------- | ----- |
|              |         |       |
`,
  Economics: `### Model & Assumptions
- 

### Formula
$$

$$

### Real-World Example
`,
  Politics: `### Key Actors & Positions
| Actor | Position | Reasoning |
| ----- | -------- | --------- |
|       |          |           |

### Institutions & System

### Arguments For vs Against
**For:**
- 

**Against:**
- 
`
};
tR += extra[subject];
-%>

### Visual
<%*
const ea = app.plugins.plugins["obsidian-excalidraw-plugin"]?.ea;
const folder = "07 - System/08 - Excalidraw";
const filename = `${name}-structure`;
const path = `${folder}/${filename}.excalidraw.md`;

if (ea && !app.vault.getAbstractFileByPath(path)) {
  ea.reset();
  await ea.create({ filename: filename, foldername: folder, onNewPane: false });
}
tR += `![[${path}|600]]`;
-%>

### Example / Case Study

### Practice & Homework
- [ ] 

### Exam Hints
**Teacher said it will be on the exam:**
- 

**Stressed as important (repeated it, slowed down, "remember this", "pay attention here"):**
- 
