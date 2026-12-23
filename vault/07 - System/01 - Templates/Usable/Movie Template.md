---
Type: Reference
Format: Movie
Domain:
categories:
  - fiction
Parent:
author: "[[]]"
genre:
  - 
themes:
runtime:
year:
rating:
reference-status:
cover:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - movie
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

Where this movie will help you?

%% col-end %%


---

## I. First Impression

- Expectations:
    
- Initial impression:
    

---

## II. Story and Setting

- Premise:
    
- Setting / Worldbuilding:
    
- Plot overview:
    
- Major conflicts:
    
- Status / Ending:
    

---

## III. Characters

### Character —

- Role in the story:
    
- Motivations & Goals:
    
- Character development / Arc:
    
- Relationships:
    

---

## IV. Themes and Ideas

### Theme —

- What the movie explores:
    
- How it manifests in the story:
    
- Meaning / Message:
    

---

## V. Cinematography and Craft

- Direction & visual style:
    
- Pacing & editing:
    
- Notable scenes / shots:
    
- Sound & score:
    
- Tone & mood:
    

---

## VI. Recall

- Story in my own words:
    
- Key characters and major events:
    
- Core themes:
    
- Memorable moments / quotes:
    

---

## VII. Reflection

- What stayed with me:
    
- Personal rating & thoughts:
    
- Questions left open:
    
