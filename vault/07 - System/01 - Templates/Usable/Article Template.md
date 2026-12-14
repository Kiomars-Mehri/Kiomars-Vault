---
Type: Reference
Format: Article
Domain:
categories:
Parent:
author: "[[]]"
website:
genre:
year:
rating:
reference-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - article
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
%>

# <% name %>

## I. Main Idea

- Central claim:
    
- Main question:
    
- Purpose:
    

---

## II. Key Points

### 1.

- Main point:
    
- Explanation:
    
- Evidence or examples:
    

### 2.

- Main point:
    
- Explanation:
    
- Evidence or examples:
    

### 3.

- Main point:
    
- Explanation:
    
- Evidence or examples:
    

---

## III. Evaluation

- Strongest evidence:
    
- Assumptions or weaknesses:
    
- Reliability and limitations:
    

---

## IV. Recall

- Main argument in my own words:
    
- Most important points:
    

---

## V. Reflection

- What I learned:
    
- How it connects to what I know:
    
- What to investigate further: