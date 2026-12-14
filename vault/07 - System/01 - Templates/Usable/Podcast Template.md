---
Type: Reference
Format: Podcast
Domain: 
- ♣Mind
categories:
Parent:
creator:
genre:
platform:
year:
rating:
reference-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - podcast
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
    

---

## II. Key Ideas and Events

### 1.

- Main point:
    
- Explanation or context:
    
- Example, story, or evidence:
    

### 2.

- Main point:
    
- Explanation or context:
    
- Example, story, or evidence:
    

### 3.

- Main point:
    
- Explanation or context:
    
- Example, story, or evidence:
    

---

## III. Important Moments

- Timestamp:
    
- Quote or moment:
    
- Why it matters:
    

---

## IV. Evaluation

- Strongest insight:
    
- Uncertainties or weaknesses:
    

---

## V. Recall

- Main message:
    
- Explanation in my own words:
    

---

## VI. Reflection

- What I learned:
    
- What I can apply:
    
- What to explore further: