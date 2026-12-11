---
Type: Orbit
DATE: <% tp.date.now("YYYY-MM-DD")%>T<%tp.date.now("HH:mm") %>
Domain:
categories:
Rating:
Parent:
Orbit-Status:
cssclasses:
  - orbit
Tags:
---
Planned --> Active --> On-Hold --> Completed --> Cancelled
<%* const clean = s => (s ?? "").trim().replace(/[\/:*?"<>|]/g, "-"); const name = clean(await tp.system.prompt("Orbit name")); if (!name) { return; } await tp.file.rename(name); -%>

# ♠ <% name %>

%% col-start %%

%% col-break:b:primary %%

###### Objective

%% col-break:b:primary %%

###### Milestones

- [ ]
- [ ]
- [ ]

%% col-end %%

---

### Campaign Journal

### Completion

**What completion looks like:**

**Achievement:**