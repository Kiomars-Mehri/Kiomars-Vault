---
Type: Reference
Format: Video
Domain: 
- ♣Mind
categories:
Parent:
creator:
platform:
url:
genre:
year:
rating:
reference-status:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - video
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

## II. Key Ideas

### 1.

- Main point:
- Explanation:
- Example or demonstration:

### 2.

- Main point:
- Explanation:
- Example or demonstration:

### 3.

- Main point:
- Explanation:
- Example or demonstration:

---

## III. Important Moments

- Timestamp:
- What happens:
- Why it matters:

---

## IV. Evaluation

- Strongest point:
- Claims to verify:
- Missing context or limitations:

---

## V. Recall

- Main message in my own words:
- Most important things I learned:

---

## VI. Reflection

- What I learned:
- What I can apply:
- What to explore further: