---
Type: Recipe
Format: Recipe
Domain:
  - ♠Body
categories:
  - Nutrition
Parent:
Cuisine:
Servings:
Prep-Time:
Cook-Time:
Difficulty:
DATE: <% tp.date.now("YYYY-MM-DD") %>T<% tp.date.now("HH:mm") %>
cssclasses:
  - recipe
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("Recipe name"));
if (!name) { return; }
await tp.file.rename(name);
-%>
# <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Overview

%% col-break:b:primary %%

###### Nutrition (per serving)

| Nutrient | Amount |
| -------- | ------ |
| Calories |        |
| Protein  |        |
| Carbs    |        |
| Fat      |        |

%% col-end %%

---

## I. Overview

- Dish:
    
- Cuisine:
    
- Servings:
    
- Prep / cook time:
    

---

## II. Ingredients

| Ingredient | Amount |
| ---------- | ------ |
|            |        |
|            |        |

---

## III. Steps
1. 
2. 
3. 

---

## IV. Nutrition Details

- Calories:
    
- Protein:
    
- Carbs:
    
- Fat:
    
- Notes:
    

---

## V. Notes & Variations
- 

---

## VI. Rating
- 
