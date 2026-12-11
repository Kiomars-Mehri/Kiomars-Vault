# Reset — Kiomars update & reset

Everything that updates, resets and publishes this vault lives in this folder:
`07 - System/04 - Scripts/Reset/`

| File | What it is |
| --- | --- |
| `kiomars.js` | The QuickAdd command. Update, reset, restore, status. **It can update itself.** |
| `rules.json` | Which parts of the vault ship in a release (used by `publish.mjs`): `managed`, `seed`, `starter`. |
| `publish.mjs` | Maintainer tool: copies the shipped parts of this vault into the GitHub repo folder and writes `manifest.json`. |
| `Kiomars Config.md` | Settings the Board reads (folders, calendar file, sleep target). Never overwritten by an update. |
| `dev/run-tests.mjs` | Offline test of all of the above against pretend vaults. Not published. |
| `Backups/`, `Updates/`, `state.json` | Made by the script. Not published. |

## Set it up once

1. In `kiomars.js`, set `DEFAULT_REPO` to `owner/name` of your public GitHub repository.
2. QuickAdd → *Manage macros* → new macro **Kiomars** → *Add user script* → `kiomars.js`.
3. QuickAdd → *Add choice* → **Macro** → pick it → ⚡ to make it a command.

## What a release can and cannot touch

| Place | Rule |
| --- | --- |
| `00`, `01 - Knowledge`, `02 - Inkstone`, `03 - Orbit`, `05 - Academic`, `06 - References`, `99` | **Never** |
| `04 - Matrix` | Only `00.Board Matrix` and the four `01.♠ ♣ ♥ ♦ … Matrix` notes. Your own matrices: never |
| `07 - System/01 - Templates` | `Permanent` and `Usable` are updated. `User`: never |
| `07 - System/02 - Bases` | Only the four `01.♠ ♣ ♥ ♦ … Matrix.base` files. Everything else: never |
| `07 - System/03 - Charts` | Updated |
| `07 - System/04 - Scripts` | Updated, including this folder. `User`: never. The calendar, budget and board data files: never |
| `07 - System/05 - Prompts` | Root files updated. `User`: never |
| `06 - Assets`, `07 - Attachments`, Excalidraw, Copilot | **Never** (see "Later") |
| `Kiomars Board.md`, `Kiomars Calendar.md`, `Kiomars Budget.md` | Updated |
| `.obsidian/snippets` | `*.css` updated. `User.css`: never |
| `.obsidian/hotkeys.json`, `workspace.json`, `workspaces.json` | Seeded once (only if missing), then **never overwritten** — your later edits win |
| `.obsidian` plugins, themes, appearance/plugin settings · `.trash` · `.copilot` · `.opencode` | **Never** |

The Board, Calendar and Budget apps all ship in the same release: their HTML (and the Budget project file) and root bridge
notes update normally, while their `*-data.json` files never leave your vault.

### Starter examples

`rules.json → starter` is a third list, used only by `publish.mjs`. Those files are copied into the release's `vault/`
folder (so a manual first download includes them) but **never written into `manifest.json`**. The updater therefore
cannot install, overwrite, re-add or reset them — delete them whenever you like, and an update will never bring them back.
They are also not allowed by `ZONES`, which is what keeps the guarantee honest.

These limits are hard-coded in `kiomars.js` (the `ZONES` and `DENY` lists). A release cannot widen them, and `publish.mjs`
refuses to publish anything the updater would refuse to install.

If you edited a shipped file, an update never replaces it silently: you tick the files you *do* want replaced, and the new
version of the others is saved in `Updates/<version>/` for you to merge by hand.

## Updating the updater

`kiomars.js`, `rules.json` and `publish.mjs` ship like everything else. Safeguards:

- A new `kiomars.js` is syntax-checked **before** anything is written, and the Reset folder is always written **last**.
- The old copy goes to `Backups/<time>/` first. If a new updater ever misbehaves, copy it back by hand.
- *Updater self-update: ON/OFF* in the menu lets you skip the Reset folder when you want to stay on your version.
- `publish.mjs` refuses to publish if `kiomars.js` cannot even be loaded.

## Publishing a release (maintainer)

1. Work in your vault as usual.
2. Terminal, from anywhere:
   `node "<vault>/07 - System/04 - Scripts/Reset/publish.mjs" <path-to-repo-folder> 0.2.0 --dry` — look, then run it without `--dry`.
3. It prints the git commands. Commit, tag `v0.2.0`, push, then on GitHub: **Releases → Draft a new release → tag → Publish.**
4. It also scans the files for secrets (calendar address, tokens, keys) and refuses to publish if it finds any.

## Later

Parked decisions, **not shipped and not touched**: `06 - Assets` (placeholder images — check licences first),
Excalidraw and Copilot folders, `.obsidian/*.json` (appearance, graph, plugin settings), `.copilot`, `.opencode`.
Move a path out of `rules.json → later` and into `managed` (and allow it in `ZONES` in `kiomars.js`) only when you decide.
Hotkeys and workspace layouts are already allowed, but only as `seed`: they install once and are never overwritten.
