---
Type: Matrix
DATE: <% tp.date.now("YYYY-MM-DD")%>T<%tp.date.now("HH:mm") %>
Domain:
categories:
Parent:
Matrix-Status:
cssclasses:
  - matrix
tags:
---
<%*
const clean = s => (s ?? "").trim().replace(/[\\/:*?"<>|]/g, "-");
const name = clean(await tp.system.prompt("File name"));
if (!name) { return; }
await tp.file.rename(name);
%>

| Status         | Meaning                                                                              |
| -------------- | ------------------------------------------------------------------------------------ |
| `Seed`         | The Matrix has been created but has little structure.                                |
| `Building`     | You are actively adding notes, connections, and organization.                        |
| `Established`  | It has enough structure to serve its purpose and navigate the subject effectively.   |
| `Needs-Review` | Its organization has become outdated, messy, or incomplete enough to need attention. |
| `Archived`     | You no longer actively maintain it.                                                  |

![[<% name %>.base]]


