---
Type: Reference
Format: book
Domain:
categories:
  - fiction
Parent:
author: "[[]]"
genre:
Themes:
pages:
year:
rating:
reference-status:
cover:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - fiction
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
const cover = (await tp.system.prompt("Cover URL", "", true)) ?? "";
if (cover) {
  await app.fileManager.processFrontMatter(tp.config.target_file, fm => { fm.cover = cover; });
}
%>


# <% name %>

%% col-start %%

%% col-break:b:primary %%

Cover
![Cover](<% cover %>)

%% col-break:b:primary %%

Where This book will help you?

%% col-end %%


---

## I. First Impression

- Expectations:
    
- Initial impression:
    

---

## II. Story and Setting

- Premise:
    
- Setting:
    
- Central conflict:
    
- Main events:
    
- Ending:
    

---

## III. Characters

### Character —

- Role in the story:
    
- Motivations:
    
- Development:
    
- Relationships:
    

---

## IV. Themes and Ideas

### Theme —

- What the story explores:
    
- How it appears in the story:
    
- What it might mean:
    

---

## V. Author's Craft

- Narration and perspective:
    
- Writing style:
    
- Symbolism and recurring details:
    
- How the story creates its effect:
    

---

## VI. Recall

- Story in my own words:
    
- Most important characters and events:
    
- Key themes:
    
- Details I remember:
    
- What I might have missed:
    

---

## VII. Reflection

- What stayed with me:
    
- What I understood differently:
    
- My interpretation:
    
- Questions left open: