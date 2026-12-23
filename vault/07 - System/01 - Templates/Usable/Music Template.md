---
Type: Reference
Format: Music
Domain:
categories:
  - music
Parent:
artist: "[[]]"
album:
genre:
  - 
instruments:
  - 
year:
rating:
reference-status:
cover:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - music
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

Where this music will help you?

%% col-end %%


---

## I. First Impression

- Expectations:
    
- Initial impression:
    

---

## II. Musical Identity

- Artist / Composer:
    
- Album / Work:
    
- Genre / Style:
    
- Instruments / Ensemble:
    
- Era / Context:
    

---

## III. Tracklist and Structure

| Track / Movement | Length | Mood / Idea |
| ---------------- | ------ | ----------- |
|                  |        |             |
|                  |        |             |

---

## IV. Sound and Craft

- Form / Structure:
    
- Key & Harmony:
    
- Rhythm & Tempo:
    
- Melody & Motifs:
    
- Arrangement / Production:
    
- Notable passages:
    

---

## V. Lyrics and Meaning

- Central themes:
    
- Key lines / passages:
    
- Story / Imagery:
    
- Mood / Message:
    

---

## VI. Context and Connections

- Influences:
    
- Influenced / Legacy:
    
- Similar works:
    
- Historical / Cultural context:
    

---

## VII. Recall

- Sound in my own words:
    
- Key tracks / passages:
    
- Core themes:
    
- Memorable moments / quotes:
    

---

## VIII. Reflection

- What stayed with me:
    
- Personal rating & thoughts:
    
- Questions left open:
    
