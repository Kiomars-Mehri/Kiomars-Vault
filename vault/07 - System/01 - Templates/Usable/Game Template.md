---
Type: Reference
Format: Game
Domain:
categories:
Parent:
platform:
developer:
publisher:
genre:
  - 
release-year:
rating:
reference-status:
cover:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - game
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

Where this game will help you?

%% col-end %%


---

## I. First Impression

- Expectations:
    
- Initial impression:
    

---

## II. Overview

- Platform:
    
- Developer / Publisher:
    
- Genre:
    
- Release year:
    
- Premise:
    
- Setting / Worldbuilding:
    
- Status / Ending:
    

---

## III. Gameplay

- Core loop:
    
- Mechanics:
    
- Controls:
    
- Difficulty:
    
- Pacing:
    
- Progression / Systems:
    

---

## IV. Story and World

- Plot overview:
    
- Major conflicts:
    
- Lore / Worldbuilding:
    
- Factions / Groups:
    

---

## V. Characters

### Character —

- Role in the story:
    
- Motivations & Goals:
    
- Character development / Arc:
    
- Relationships:
    

---

## VI. Art, Sound and Feel

- Visual style / Art direction:
    
- Music & sound design:
    
- UI / UX:
    
- Atmosphere / Tone:
    
- Notable scenes / moments:
    

---

## VII. Themes and Ideas

### Theme —

- What the game explores:
    
- How it manifests in play:
    
- Meaning / Message:
    

---

## VIII. My Playthrough

- Platform played:
    
- Hours played:
    
- Difficulty:
    
- Build / Choices:
    
- Completion:
    

---

## IX. Recall

- Gameplay in my own words:
    
- Key characters and events:
    
- Core themes:
    
- Memorable moments / quotes:
    

---

## X. Reflection

- What stayed with me:
    
- Personal rating & thoughts:
    
- Questions left open:
    
