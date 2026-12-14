---
Type: Reference
DATE: <% tp.date.now("YYYY-MM-DD")%>T<%tp.date.now("HH:mm") %>
Domain:
categories:
Parent:
Format:
Reference-Status:
cssclasses:
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
%>

Consuming --> Unprocessed --> Reviewed --> Extracted --> Needs-Update