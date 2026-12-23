---
Type: Reference
Format: book
Domain: 
- ♣Mind
categories:
  - non-fiction
Parent:
author: "[[]]"
genre:
Themes:
pages:
year:
rating:
reference-status:
cover:
DATE: <% tp.date.now("YYYY-MM-DD")%>T<%tp.date.now("HH:mm") %>
cssclasses:
  - nonfiction
Tags:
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


## I. Main Idea

_Central idea or problem the book addresses._

---

## II. Chapters and Topics

### Chapter 1 —

_Chapter's main idea._

#### A. Topic 1

- Main point:
    
- Details:
    
- Examples / evidence:
    
- Understanding:
    

#### B. Topic 2

- Main point:
    
- Details:
    
- Examples / evidence:
    
- Understanding:
    

#### C. Topic 3

- Main point:
    
- Details:
    
- Examples / evidence:
    
- Understanding:
    

#### D. Topic 4

- Main point:
    
- Details:
    
- Examples / evidence:
    
- Understanding:
    

_Repeat for other chapters and relevant topics._

---

## III. Conclusion

- Main message:
    
- How the chapters connect:
    
- Author's conclusions:
    
- Open questions:
    

**Summary:**

---

## IV. Recall

_Recall the book's key ideas without looking at your notes._

- Main idea:
    
- Key points:
    
- Supporting examples:
    
- Connections:
    
- Own explanation:
    

---

## V. Reflection

- What I learned:
    
- What challenged my thinking:
    
- Practical applications:
    
- What to explore further: