---
Type: Knowledge
DATE: <% tp.date.now("YYYY-MM-DD")%>T<%tp.date.now("HH:mm") %>
Domain:
categories:
Parent:
Knowledge-Status:
cssclasses:
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
%>

`Seed → Developing → Evergreen`, with `Needs-Review`