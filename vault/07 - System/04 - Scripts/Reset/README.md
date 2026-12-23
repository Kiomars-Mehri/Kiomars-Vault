# Reset — Kiomars update & reset

Everything that updates, resets and publishes this vault lives in this folder:
`07 - System/04 - Scripts/Reset/`

| File | What it is |
| --- | --- |
| `kiomars.js` | The QuickAdd command. Update, reset, restore, status. **It can update itself.** |
| `rules.json` | Which parts of the vault ship in a release (used by `publish.mjs`): `managed`, `seed`, `starter`, `extras`. |
| `publish.mjs` | Maintainer tool: copies the shipped parts of this vault into the GitHub repo folder and writes `manifest.json`. Keeps a `.gitkeep` in empty folders so git remembers them. |
| `pack.mjs` | Maintainer tool: builds the release zip from `<repo>/vault`, with a real entry for every folder so empty ones survive unzipping. Strips the `.gitkeep` markers. |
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
| `06 - Assets`, `07 - Attachments`, Excalidraw, Copilot | First download only (never updated) |
| `Kiomars Board.md`, `Kiomars Calendar.md`, `Kiomars Budget.md`, `Kiomars Shelf.md` | Updated |
| `.obsidian/snippets` | `*.css` updated. `User.css`: never |
| `.obsidian/hotkeys.json`, `workspace.json`, `workspaces.json` | Seeded once (only if missing), then **never overwritten automatically** — your later edits win. An update may offer the newer release version in a checklist |
| `.obsidian/plugins/**` (bundled plugins) | Installed **only when missing**; your plugin versions are never downgraded. A settings file (`data.json`) you have not changed from a previously shipped default is refreshed (backed up first); edited settings are offered in the update checklist |
| `.obsidian/core-plugins.json`, `community-plugins.json` | **Additive only**: a required core plugin is turned on and a newly installed community plugin is enabled; nothing is ever turned off and no plugin you disabled is re-enabled |
| `.obsidian` themes, appearance and other plugin settings | First download only (never updated) |
| `.trash` · `.copilot` · `.opencode` · chat history | **Never** |

The Board, Calendar, Budget and Shelf apps all ship in the same release: their HTML (and the Budget project file) and root bridge
notes update normally, while their `*-data.json` files never leave your vault. The Shelf's HTML lives in
`07 - System/04 - Scripts/Shelf/Kiomars-Shelf.html` and its root bridge note is `Kiomars Shelf.md`.

### Starter files (first download only)

`rules.json → starter` is the third list, used only by `publish.mjs`. It is currently `**`: everything that is
not `managed`, `seed` or `extras` — examples, assets, themes, snippets, hotkeys and plugin settings —
is copied into the release's `vault/` folder but **never written into `manifest.json`**. The updater therefore
cannot install, overwrite, re-add or reset those files. Delete any of them whenever you like; an update will
never bring them back. Your journal (`02 - Inkstone`) is excluded: dated pages are personal, and the Journals
plugin creates them fresh.

### Bundled plugins and switches (extras)

`rules.json → extras` marks the plugin folders and the two switch files. They are normal first-download files,
but they *also* get a separate `extras` list in `manifest.json` (never in `files`), so an update can deliver them
while older updaters keep ignoring them:

- `install` (`.obsidian/plugins/*/*`): write the file **only if it is missing**. An installed plugin keeps your
  version, so Obsidian's own plugin updates are never rolled back. A settings file (`*/data.json`) carries an extra
  `previous` list: the hashes of the defaults earlier releases shipped. If your local copy still matches one of
  them, you never edited it, so the release's settings replace it (backed up first). Anything else — your own
  choices, a plugin's own changes — is kept. Older updaters ignore `previous` and simply keep the file, as before.
- `enable` (`.obsidian/core-plugins.json`): copy only the `true` switches from the release. A switch you turned
  off stays off, and your other core-plugin choices are untouched.
- `addIds` (`.obsidian/community-plugins.json`): add an id only when that plugin is being installed for the
  first time (its folder was missing). A plugin you deliberately removed stays disabled.

Because these entries live outside `manifest.files`, a v0.2-era updater can still read a new release: it simply
ignores `extras` on the first pass, updates `kiomars.js`, and the next run applies them.

### Sanitizing the published copy

`rules.json → sanitize` rewrites only the copy that goes into the repo. Your vault is never modified. It removes:

- API keys, `userId` / keychain ids and absolute machine paths from plugin settings,
- Note Mover history and Spaced Repetition schedules (they contain your note paths),
- Attachment Management's rename history (`originalNameStorage`),
- personal snippets from `appearance.json`, and
- the `taskboneAPIkey` from Excalidraw.

`publish.mjs` then refuses to publish if any key-like string or absolute home path survives in the packaged
text files. The live vault keeps its keys and history, so your Copilot/Excalidraw setup keeps working.

These limits are hard-coded in `kiomars.js` (the `ZONES` and `DENY` lists; the two plugin-switch files and plugin
root files use a separate, narrow `isExtraAllowed` list). A release cannot widen them, and `publish.mjs` refuses to
publish anything either allow-list would refuse.

If you edited a shipped file, an update never replaces it silently: you tick the files you *do* want replaced, and the new
version of the others is saved in `Updates/<version>/` for you to merge by hand.

The same idea applies to the files that are normally yours: hotkeys, workspace layouts and bundled plugin settings. When a
release brings a newer copy, the update shows an **Optional changes in this release** checklist. Nothing is ticked by default.
Anything you tick is backed up first and then replaced; anything you leave unticked stays exactly as you had it. The checklist
only appears while a real update is being applied, so a routine “You are up to date” check never nags you.

## Updating the updater

`kiomars.js`, `rules.json`, `publish.mjs` and `pack.mjs` ship like everything else. Safeguards:

- A new `kiomars.js` is syntax-checked **before** anything is written, and the Reset folder is always written **last**.
- The old copy goes to `Backups/<time>/` first. If a new updater ever misbehaves, copy it back by hand.
- *Updater self-update: ON/OFF* in the menu lets you skip the Reset folder when you want to stay on your version.
- `publish.mjs` refuses to publish if `kiomars.js` cannot even be loaded.

## Publishing a release (maintainer)

1. Work in your vault as usual.
2. Terminal, from anywhere:
   `node "<vault>/07 - System/04 - Scripts/Reset/publish.mjs" <path-to-repo-folder> 0.3.0 --dry` — look, then run it without `--dry`.
3. It prints the git commands. Commit, tag `v0.3.0`, push.
4. Build the release zip:
   `node "<vault>/07 - System/04 - Scripts/Reset/pack.mjs" <path-to-repo-folder> 0.3.0`
   It writes `Kiomars-Vault-v0.3.0.zip` next to the repo folder (`vault/` at the zip root, empty folders included).
   Attach that zip to the GitHub release and link `THIRD-PARTY.md` from the README.
5. `publish.mjs` scans the **sanitized** copies for secrets and absolute home paths, and refuses to publish if any survive.

`rules.json → directories` names the folders that must be present even when empty and even if they are missing from the
source (attachments, `User` folders, Charts). On top of that, every empty folder in the vault is kept automatically —
so a folder you create today ships in the next release — while tool caches (`.trash`, `.copilot`, `07 - System/copilot`,
`Reset/Backups`, `Reset/Updates`, `dev/`) are skipped. `publish.mjs` keeps them in git with a `.gitkeep` marker and writes
the same list into `manifest.json → directories`; `pack.mjs` writes the folder entries and leaves the markers out of the
zip, so nobody sees them after unzipping.

The updater creates any missing folder from `manifest.json → directories`. Creating an empty folder never writes a file
inside it, so the hard rules stay intact: the updater can bring back `07 - System/07 - Attachments/IMG` or a `User`
folder, but still never writes into `07 - Attachments` or `User`. Unsafe entries (absolute paths, `..`, hidden tool
folders) are ignored. Missing folders are also restored on a same-version run, so a vault that already updated can catch
up without waiting for the next release.

## Not shipped

`.trash`, `.copilot`, `.opencode` (and other tool caches), chat history, `Reset/Backups`, `Reset/Updates`,
`Reset/state.json`, the `dev/` tests, `**/User/**` and `User.css`, plugin backup files (`*.bak`), and the
calendar/budget/board `*-data.json` files. These are personal or operational. The apps create their data files on first use.

Hotkeys and workspace layouts are `seed`: installed once, never overwritten automatically (an update can offer a newer
release copy in its optional checklist). Bundled plugin files and the two switch files are `extras`: installed only when
missing and merged additively on update; bundled plugin settings are refreshed only while they still match a previously
shipped default, and edited settings are offered in the same checklist. Other plugin settings and themes are `starter`:
included in the first download, then left entirely to you.
