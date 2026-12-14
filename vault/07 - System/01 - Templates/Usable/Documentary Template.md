---
Type: Reference
Format: Documentary
Domain:
categories:
Parent:
creator:
genre:
year:
rating:
reference-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - documentary
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
%>

# <% name %>

## I. Overview

- Main subject:
    
- Central question:
    
- Main message:
    

---

## II. Key Events and Ideas

### 1.

- Main point:
    
- Important details:
    
- Evidence or examples:
    

### 2.

- Main point:
    
- Important details:
    
- Evidence or examples:
    

### 3.

- Main point:
    
- Important details:
    
- Evidence or examples:
    

---

## III. Presentation

- Important scenes or moments:
    
- Visuals, interviews, or narration:
    
- Timestamps:
    

---

## IV. Evaluation

- Strongest evidence:
    
- Claims to verify:
    
- Missing perspectives or limitations:
    

---

## V. Recall

- Main message in my own words:
    
- Most important things I learned:
    

---

## VI. Reflection

- What changed my understanding:
    
- What I can apply:
    
- What to explore further: