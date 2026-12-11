---
Type: Person
Format: Profile
Domain:
  - ♥Relationships
categories:
  - Relationships
Parent:
Relation:
Closeness:
Birthday:
Contact:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - person
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Person name"));
if (!name) { return; }
await tp.file.rename(name);
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Who They Are

%% col-break:b:primary %%

###### Key Facts

- 
- 
- 

%% col-end %%

---

## I. Overview

- Who they are:
    
- How we met / context:
    
- Current relationship:
    

---

## II. Key Facts

| Field | Detail |
| ----- | ------ |
| Birthday |  |
| Contact |  |
| Location |  |
| Occupation |  |

---

## III. Interests & Preferences
- 

---

## IV. Important Dates & Memories
- 

---

## V. Boundaries & Agreements
- 

---

## VI. Follow-Ups
- [ ] 

---

## VII. Notes
- 
