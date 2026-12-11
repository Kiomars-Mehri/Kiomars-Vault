---
Type: Academic
Format: Language-Study
Domain:
  - ♣Mind
categories:
  - Language
Parent:
Language:
Proficiency:
Topic:
Academic-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - language
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Topic / note name"));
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

###### Core Idea

%% col-break:b:primary %%

###### Key Phrases

- 
- 
- 

%% col-end %%

---

## I. Overview

- Language & level:
    
- Topic:
    
- Goal:
    
- Why it matters:
    

---

## II. Vocabulary

| Word / Phrase | Meaning | Pronunciation | Example |
| ------------- | ------- | ------------- | ------- |
|               |         |               |         |
|               |         |               |         |

---

## III. Grammar

### Rule
- 

### Structure / Pattern
- 

### Examples
1. 
2. 

---

## IV. Usage & Nuance

- When to use:
    
- Register (formal / informal):
    
- Common collocations:
    

---

## V. Common Mistakes
- 
- 

### Corrections
- 

---

## VI. Practice

### Speaking / Writing prompts
- 

### Translation drills
- 

---

## VII. Recall

- Explain it in my own words:
    
- Self-test:
    1. 
    2. 

---

## VIII. Sources

- 
