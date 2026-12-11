# Kiomars Vault

> **کیومرث** — a legendary name in Persian. I like to read it as *forever*.
> A vault that should live with you, grow with you, and slowly become your thinking tool.

Kiomars is an Obsidian vault for **students and people who don't want to learn a whole
note-taking religion before they can take a note**. It gives you a system, not a blank page:
folders, templates, tables, a project board, a calendar, and an AI that is trained to keep
your brain awake instead of doing your thinking for you.

It looks good. It is deliberately light, so it also runs on a weak laptop.

---

## Why this vault exists

Most people don't quit Obsidian because it's bad. They quit because they spend three weeks
designing a system and no time thinking.

Kiomars ships the system:

- **A deck of cards for your life.** Every note belongs to one of four suits:
  ♠ Body · ♣ Mind · ♥ Relationships · ♦ Future.
- **Templates for almost everything**, so capture takes seconds, not minutes.
- **Bases** that connect those notes into living tables instead of a pile of files.
- **An AI gatekeeper** that protects your own thinking.

The goal is simple: **connect more of your ideas, and become wiser.**
Not "store more". Not "let the AI answer". Wiser.

---

## The four suits

| Suit | Domain | What it holds |
| --- | --- | --- |
| ♠ | Body | Health, fitness, sleep, food, energy |
| ♣ | Mind | Learning, languages, philosophy, skills |
| ♥ | Relationships | Family, friends, love, social life |
| ♦ | Future | Career, money, visas, plans, dreams |

Every template asks for a `Domain`, and that one property is what lets the vault sort,
group and connect your notes automatically.

---

## The folder architecture

| Folder | What it is |
| --- | --- |
| `00` | **Inbox.** Press `Ctrl + N`, dump the thought, sort it later. |
| `01 - Knowledge` | The heart of the vault. *Zettelkasten* atomic notes: one idea per note, complete on its own, but able to complete others. |
| `02 - Inkstone` | Your journal. Ancient people told their stories on walls; inkstone is where you tell yours. Daily → weekly → monthly → quarterly → yearly. Sleep, habits, projects and more are tracked automatically in the weekly-to-yearly notes. |
| `03 - Orbit` | What your life actually circles around: **projects and actions**, not intentions. |
| `04 - Matrix` | Maps of Content. Strict blocks that connect everything and show it as a table. |
| `05 - Academic` | School and university. A template for every subject I could think of. |
| `06 - References` | Anything you consume and plan to extract knowledge from: books, articles, videos, podcasts. |
| `07 - System` | The engine. Templates, bases, scripts, prompts. Be careful here. |
| `99` | Archive. Anything you don't want, but can't delete. |

You don't have to file anything by hand: set the note's properties and it moves to the
right folder — attachments included.

### Inkstone: three questions

The journal is deliberately simple. Every day:

1. **What did you do?** Empty yourself here.
2. **What did you do right?** Give yourself some credit.
3. **What can you do better next time?** Find your weak points.

> Please don't use AI to reflect on your Inkstone notes. That thinking is yours.

### Matrix: maps, not folders

- **00 level** — `00.Board Matrix`, the home map. It opens when you start Obsidian.
- **01 level** — the four domain matrices (♠ ♣ ♥ ♦). Connections live here.
- **02, 03, …** — build deeper matrices around a topic as you go deeper into it.

---

## Three notes at the root

| Note | What it does |
| --- | --- |
| **Kiomars Board** | Your chessboard. See and manage every project in one place: rate it like a card (2 → King), add steps and notes, pick a domain, and the board shows how important it is. |
| **Kiomars Budget** | For students with limited money: monthly target, savings goals, a plan you can change whenever life changes. |
| **Kiomars Calendar** | Time management, activity modes, and a Pomodoro that tracks your study goal. Your progress appears on the Board and as *Mana* in the calendar. |

---

## Studying faster

- `Ctrl + N` — inbox note, decide later.
- `Ctrl + Shift + T` — pick a template (Math, Physics, Chemistry, Biology, CS, Lab,
  Literature, Humanities, Psychology, Language, books, articles, videos, podcasts …).
  Bind this hotkey to Templater's *Insert template* command if yours differs.
- **Excalidraw** is built into most templates for diagrams.
- **LaTeX** and the LaTeX snippet suite let you type maths almost as fast as the teacher speaks.
- **Flashcards:** connect an OpenRouter API key in the *Copilot* plugin. In the right panel,
  first apply the **Gatekeeper** prompt, add one line — *"don't read the Inkstone folder"* —
  then use the other prompts. The **Lecture Note Processor** reformats a messy class note
  without touching your words and creates flashcards for spaced repetition.

## AI with a seatbelt

`07 - System/05 - Prompts/AI Usage Gatekeeper.md` is the first prompt you apply.
Its job is to keep you the thinker: it asks before it answers, it refuses to do the work
that is supposed to grow you, and it keeps your notes yours.

Use AI to **process and organise**, not to replace the reflection.

---

## Graph view

The graph is styled to be readable, but the real work is yours: connect ideas in the most
possible — and impossible — ways. Link what looks only 5% relevant. Your mind grows, and
the graph shows it back to you.

---

## Updating and resetting

The vault can update itself.

1. `Ctrl + P` → **QuickAdd** → the **Kiomars** command.
2. Choose **Check for updates**, **Reset vault config**, **Restore system files**,
   **Restore from a backup**, or **Status**.

Your own notes, your Orbit folder, your journal, your calendar/budget/board data are
**never** touched by an update. If you edited a shipped file, the update asks before
replacing it and keeps a backup.

---

## Requirements

- **Obsidian 1.9 or newer** (Bases support).
- Community plugins (install from *Settings → Community plugins*):
  - **Required:** QuickAdd, Templater, Dataview, Excalidraw, Copilot
  - **Recommended:** Meta Bind, Charts, Spaced Repetition, LaTeX Suite,
    Advanced Multi Column, Note Mover Shortcut, Attachment Management
- Enable the `Kiomars-*.css` snippets in *Settings → Appearance → CSS snippets*.
- The **OLED.Black** theme is what I use; the vault also works without it.
- A starter `workspace.json` and hotkeys are included. They install once and are **never overwritten** — change them freely.

## Install

1. Install Obsidian and create a new vault.
2. Copy the **contents of the release's `vault/` folder** into your vault root.
3. Install the plugins above and enable the CSS snippets.
4. Create the QuickAdd macro: *Manage macros → New macro → Add user script* →
   `07 - System/04 - Scripts/Reset/kiomars.js`, then add it as a command.
5. Open **Kiomars Board** and follow **Example - Guide Matrix** (linked at the top of the Board).

---

## Start with the examples

The first download includes **13 example notes** — a note of most types, all named
`Example - …`, plus `04 - Matrix/02.Example - Guide Matrix.md`, a short tour of the vault.
The journal deliberately has no example: a daily page is personal from the first line.

| Folder | What you can see |
| --- | --- |
| `00` | A raw inbox capture — no `Domain` yet, and that is fine |
| `01 - Knowledge` | Atomic notes that link to each other, plus one Concept note |
| `03 - Orbit` | One active project, one completed project, one Relationships project |
| `04 - Matrix` | The guide itself: a 02-level map of the vault |
| `05 - Academic` | A maths lecture and a lab report |
| `06 - References` | A book note and a video note |
| `99` | An archived project, and why its `Type` becomes `Note` |

They are **only in the first download**. They are not in `manifest.json`, so
*Check for updates* and *Reset* cannot install, overwrite or bring them back.
Delete them whenever you like — the vault does not depend on them.

---

## Share your changes

This vault is meant to grow. If you add a template, fix a bug, design a better matrix,
or just have an idea — please send it back. Every improvement makes it a longer-lived tool
for the next student.

Open an issue, a pull request, or write to me. Credit is always given.
Start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License

MIT — see [`LICENSE`](LICENSE). Use it, change it, share it.
