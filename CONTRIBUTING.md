# Contributing to Kiomars Vault

Thanks for wanting to make this vault better. It is built to grow, and every improvement
you send back makes it a longer-lived tool for the next student.

You don't have to be a programmer. A better template, a clearer prompt, a fixed typo or a
screenshot of something confusing is a real contribution.

---

## Ways to contribute

| You have… | Do this |
| --- | --- |
| A question or an idea | Open an **issue** |
| A bug ("this template breaks", "the board is empty") | Open an **issue** with what you expected, what happened, and your Obsidian version |
| A fix or a new template | Open a **pull request** |
| A better matrix, base, or graph setup | Share a screenshot + the files in an issue |
| A prompt that works well | Send it with a short note about when to use it |
| No time to code | Share the vault with a friend who studies — that helps too |

---

## What lives where

The repository mirrors the vault under `vault/`, so paths are identical to what you see
in Obsidian.

```
vault/                          ← the shipped part of the vault
├── Kiomars Board.md
├── Kiomars Calendar.md
├── Kiomars Budget.md
├── 04 - Matrix/
├── 07 - System/
│   ├── 01 - Templates/
│   ├── 02 - Bases/
│   ├── 04 - Scripts/
│   └── 05 - Prompts/
└── .obsidian/
    ├── plugins/                ← plugins + their settings
    ├── themes/                 ← OLED.Black
    ├── snippets/               ← Kiomars-*.css
    └── appearance.json, community-plugins.json, …
manifest.json                   ← file list + hashes (written by publish.mjs)
THIRD-PARTY.md                  ← plugin and theme credits
```

**Please don't change `manifest.json` by hand.** It is generated and hash-checked.

Your **own notes never ship**: journal entries, Orbit projects, `05`/`06` notes and the
calendar/budget/board `*-data.json` files are excluded on purpose. `00`, `01` and `99` contain
starter examples only.

The `.obsidian` setup is a **first-download snapshot**: plugins, theme, snippets and settings
are included so a new vault works immediately, but an update never installs or overwrites them.
`publish.mjs` strips API keys, machine paths and personal history from that published copy.

---

## Sending a change

1. **Fork** the repository and create a branch:
   `git checkout -b add-chemistry-lab-template`
2. Make the change **in the same path** it has inside the vault.
3. Test it in Obsidian (see below).
4. **Commit** with a clear message:
   `Add Chemistry lab template`
5. **Push** and open a pull request. Describe:
   - what you changed,
   - why it helps,
   - how you tested it,
   - a screenshot if it changes how something looks.

Small, focused pull requests are merged fastest. One change per PR is ideal.

---

## Testing before you send

There is a real test suite for the update system. From the vault:

```bash
node "07 - System/04 - Scripts/Reset/dev/run-tests.mjs"
```

It should end with:

```
ALL CHECKS PASSED
```

For templates and CSS, check manually:

- Create a note from the template and fill every property.
- Switch between dark and light theme if your change touches colour.
- Try it in **Reading view** and **Live preview**.
- Make sure the note still moves to the right folder when properties are set.
- If you changed a base, switch through **all of its views**.

---

## Rules of the vault

These keep the vault fast, portable and safe:

- **No hard-coded personal paths.** Use the `Kiomars Config` values when possible.
- **No personal data.** No real calendar addresses, API keys, names or notes.
- **Keep it light.** The vault should run on a weak laptop: no heavy animations,
  no giant embedded files.
- **Templates stay consistent.** Keep the existing frontmatter keys (`Type`, `Domain`,
  `categories`, `Parent`, `cssclasses`) and status vocabulary.
- **Don't rename shipped files** without a migration; the updater tracks paths.
- **CSS:** scope new styles to a note class (`.math`, `.orbit`, `.matrix`, …) and the
  dark theme, as the existing snippets do.
- **Prompts:** the Gatekeeper stays the first prompt. New prompts should preserve the
  user's own wording and thinking.

---

## Credit

Everyone who contributes is credited in the release notes (and here, if you want).
If you'd rather stay anonymous, just say so.

---

## License

By contributing you agree that your work is released under the same
[MIT license](LICENSE) as the rest of the project. You keep the credit; everyone keeps
the freedom to use and improve it.
