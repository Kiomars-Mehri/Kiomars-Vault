# Kiomars Money Desk — Project File

> **Read this first in any new session.** This is the single source of truth for the budget app in this vault.
> Status: **v1.1 — polished and included in the V1 update rules** · Last updated: 2026-12-10

---

## 1. What this project is

A self-contained **budget / money-management web app** styled as a dark trading desk — candlestick charts, ticker tape, watchlist, order-book rows — living inside the Obsidian vault. It tracks:

- the money you have on hand
- how long it must last (monthly or custom periods)
- a per-category budget (allocation)
- daily purchases in a journal ("what did I buy today")
- income and a protected savings goal
- charts of balance, spending, categories, and trends

It is **100% local**: no server, no accounts, no network calls, no crypto price feed. The "trading" look is a visual language for your own data.

---

## 2. How to open it

1. Open **`Kiomars Budget.md`** in the vault root (same pattern as `Kiomars Calendar.md`).
2. The note embeds `Kiomars-Budget.html` in an iframe and bridges data to a JSON file.
3. First run: go to **Allocation**, set *money on hand at start*, then assign category budgets. Log purchases in **Ledger**.

Standalone debugging: open `07 - System/04 - Scripts/Budget/Kiomars-Budget.html` directly in a browser — it falls back to `localStorage`.

---

## 3. Files

| File | Role |
|---|---|
| `07 - System/04 - Scripts/Budget/Kiomars-Budget.html` | The entire app: HTML + CSS + vanilla JS, no dependencies |
| `07 - System/04 - Scripts/Budget/Kiomars-budget-data.json` | Vault-side data store (auto-created/updated by the bridge) |
| `Kiomars Budget.md` | Root note with dataviewjs iframe bridge + read/write handlers |
| `07 - System/04 - Scripts/Budget/PROJECT.md` | This document — decisions, architecture, roadmap |

Nothing else in the vault is modified. The Calendar app is independent.

**Release status:** included in the vault's Reset/update rules on the current unpublished V1 line. `Kiomars Budget.md` and the `Budget` folder ship; `Kiomars-budget-data.json` is excluded from publishing and blocked by the updater, so personal data never leaves this machine.

---

## 4. Modes (bottom/desktop tab bar)

1. **Terminal** — hero with money on hand, then 6 stat cards (budget left, spent, income, safe daily, days left, savings goal), insight chips, candle chart with Balance/Spending + range controls, recent fills.
2. **Allocation** — period start/end, opening balance, savings goal, carry-over toggle, per-category budget inputs with progress bars, burn rate and runway.
3. **Ledger** — the daily journal: date (defaults to today), amount, category chips, note, expense/income toggle; grouped by Today / Yesterday / weekday; search + filters; edit and delete.
4. **Charts** — full candle chart, portfolio ring (donut) + legend, order book (budget vs spent), six-period income/spend trend, top 10 fills.
5. **Settings** — currency presets + custom symbol/position/decimals, period mode, week start, carry-over default, category manager, export/import JSON, reset.

Sidebar: brand/emblem, **Log a purchase**, **Jump to today**, **Watchlist** (categories with spend bars; click = filter ledger).

---

## 5. Design system

| Token | Value | Use |
|---|---|---|
| `--bg` | `#08090a` | app background |
| `--card` / `--card2` | `#101114` / `#14161a` | panels |
| `--gold` | `#f0c14b` | brand, active controls, plan line |
| `--up` | `#5ad49a` | up candles, income, under budget |
| `--down` | `#ff5c5c` | down candles, expenses, overspend |
| `--warn` | `#ff6a00` | warnings |
| fonts | system sans + `ui-monospace`; display serif stack (`Cinzel`, Palatino, Georgia, Noto Serif) | labels + tabular numbers |
| display | local serif stack — no webfont request | hero/period title, panel titles, buttons |

No external font/CDN requests, so it works offline and does not "phone home". The display faces are a local stack: if Cinzel happens to be installed it is used, otherwise the OS serif takes over.

**v1.1 craft layer** (mirrors the Calendar's visual language, adapted to the desk):

- graph-paper texture + gold/green radial washes on the body; patterned strip at the bottom of the sidebar
- foil-framed cards: `inset 0 0 0 3px/4px` double borders on panels, soft gold hover
- gold gradient active tabs and primary buttons, matching the Calendar
- **Terminal hero**: period title, live-session pulse, money-on-hand headline with Δ vs opening, elapsed-period bar, and a three-part session footer (elapsed, savings goal, plan pace)
- **page mastheads** on Allocation / Ledger / Charts / Settings (kicker + serif title + one-line explanation)
- 6 stat cards in a 3×2 grid (money on hand moved into the hero, so it is not duplicated)
- serif small-caps labels, gold `◆` panel bullets, tabular numbers everywhere

---

## 6. Architecture

### Bridge protocol (iframe ⇄ Obsidian)

Same pattern as the Calendar app:

- iframe → note: `{ type: "AELVYN_BUDGET_READY" }`
- note → iframe: `{ type: "AELVYN_BUDGET_LOAD", payload }`
- iframe → note: `{ type: "AELVYN_BUDGET_SAVE", payload }` (note writes JSON with `app.vault.modify/create`)
- note → iframe: `{ type: "AELVYN_BUDGET_SAVE_ERROR" }` on write failure

`localStorage` key: **`kiomars_budget_state`** (offline/standalone fallback).

Boot guards (mirrors Calendar — do not remove):

- `bootPhase` — true until the vault reply arrives or 1.5 s timeout; saves during this window are local-only.
- `hasLocalEditSinceBoot` — if the user edits before a slow LOAD arrives, push local state up instead of accepting stale vault data.

### Rendering model

Single page, `currentMode` + `render()`. Views are HTML strings injected into `#viewInner`; charts are hand-built inline SVG (no chart library). Events are delegated on `#viewInner` (click/change/submit/input). `ensurePeriod(activeDate)` guarantees a period exists before every render.

---

## 7. Data model

```json
{
  "version": 1,
  "settings": {
    "currency": "AFN",
    "currencySymbol": "AFs",
    "symbolPosition": "after",
    "decimals": 0,
    "periodMode": "monthly",
    "weekStart": "monday",
    "carryOver": true
  },
  "categories": [
    { "id": "food", "name": "Food & Groceries", "color": "#f0c14b", "icon": "🍞" }
  ],
  "periods": [
    {
      "id": "m_2026-12",
      "mode": "monthly",
      "start": "2026-12-01",
      "end": "2026-12-31",
      "openingBalance": 12000,
      "savingsGoal": 2000,
      "allocations": { "food": 3000, "transport": 1000 },
      "note": ""
    }
  ],
  "entries": [
    {
      "id": "e_abc123",
      "date": "2026-12-09",
      "type": "expense",
      "amount": 250,
      "category": "food",
      "note": "bread + eggs",
      "createdAt": 1765000000000
    }
  ]
}
```

Rules / invariants:

- Dates are local ISO `YYYY-MM-DD` strings.
- `amount` is always a positive number; `type` carries the sign.
- Income entries use `category: "income"`.
- Periods must not be deleted casually: entries are filtered by their active period (`date` between `start`/`end`).
- New monthly periods are created automatically (`m_YYYY-MM`) when you navigate months. If `settings.carryOver` is on, the previous period's remaining balance becomes the new `openingBalance`.
- Deleting a category reassigns its entries to `other` (or the first remaining category) and removes its allocation from every period.

### Currency presets

`AFN (AFs)`, `USD ($)`, `EUR (€)`, `IRR (ریال)`, `TOMAN (تومان)`, `PKR (₨)`, `INR (₹)`, `TRY (₺)`, `AED (د.إ)`, `CAD (C$)`, `GBP (£)`, plus **Custom** symbol/position/decimals. Default is AFN with 0 decimals, symbol after.

---

## 8. Formulas (and why the hints exist)

- **On hand** = `openingBalance + income − expenses` (inside the active period).
- **Budget left** = `sum(allocations) − expenses`.
- **Safe daily** = `max(0, on hand − savingsGoal) / daysLeft` (0 if the period ended).
- **Days left** = calendar days from today to period end, inclusive.
- **Pace** = actual spend vs `plannedDaily × elapsedDays` (`plannedDaily = allocation / totalDays`).
- **Projected close** = `on hand − (average daily spend × daysLeft)`.
- **Category runway** = `(allocation − spent) / burnPerDay`, where `burnPerDay = spent / elapsedDays` (∞ when no spend yet).

### Candles

Switchable at the top of every chart:

- **Balance mode** — one candle per day: `open` = balance at day start, `close` = balance at day end, `high/low` = best/worst balance after each individual entry. Green if the day ended up. Gold dashed line = last close.
- **Spending mode** — `open` 0, `close` = total spent that day, `high` = total, `low` = smallest single purchase. Green when spend ≤ the planned daily allowance, red when over. Volume bars under the plot are daily spend.

Ranges: `Period`, `1W`, `1M`, `3M` (clamped to the active period). Hovering a candle shows an OHLC / spend tooltip.

---

## 9. Testing performed (v1)

Driven with headless Chrome + CDP, real DOM:

- initial render: 6 stat cards + hero, candle SVG, ticker nodes
- set opening balance + category budget + savings goal → persisted `periods[0]`
- log expense and income → entries persisted, ledger list + note rendered
- charts page: candle SVG, donut, order book rendered
- currency preset switch to USD → preview `$ 1,250,000.00`
- delete entry via UI → state updated
- month navigation → badge `JAN 2027`
- reload → state restored from `localStorage`
- all 5 modes at 1440 px: no horizontal overflow; mobile 390 px emulation: bottom tabs, off-canvas sidebar, 2-column stats, no overflow
- custom period dates saved (`start: 2026-12-05`)
- add/delete category
- **0 console errors / 0 exceptions**

### v1.1 visual re-test (2026-12-10)

- responsive widths 375 / 560 / 768 / 981 / 1100 / 1440: no horizontal overflow; hero stays single-row above 560 px
- hero shows `0 AFs` on a clean boot, then `102,500 AFs` with `Δ +2,500 vs opening` after an income/expense round-trip
- mastheads present on all four sub-views (`Plan the period`, `The fill book`, `Read the tape`, `Tune the desk`)
- currency switch + reload still persist; delete still updates state
- no text clipping inside hero; watchlist ellipsis fixed
- **0 console errors / 0 exceptions**; no network requests added

Re-run checks after changes:

```bash
python3 - <<'PY'
import re
html=open('Kiomars-Budget.html',encoding='utf-8').read()
m=re.search(r'<script>(.*?)</script>',html,re.S)
open('/tmp/opencode/budget-check.js','w').write(m.group(1))
PY
node --check /tmp/opencode/budget-check.js
```

Then open the HTML in Chrome and exercise the five modes.

---

## 10. Deliberately deferred (v2 candidates)

- recurring bills / subscriptions (auto-entries)
- multiple wallets/accounts, transfers
- debts / loans / receivables
- CSV/statement import and bank sync
- recurring savings goals and goal history
- per-day notes, attachments/receipt images
- optional real market ticker (user explicitly rejected for now — keep it offline)
- period close/archive flow and historical carry-over corrections
- export to Markdown tables for Obsidian queries

Do **not** add network calls or external chart libraries without an explicit request. The offline guarantee is a project decision.

---

## 11. Continuing in a new session

Paste this into a new session:

> From the vault root, read `07 - System/04 - Scripts/Budget/PROJECT.md` and continue the Kiomars Money Desk project. Do not modify the Calendar files. Keep the Obsidian bridge message names (`AELVYN_BUDGET_READY/LOAD/SAVE`) and the `kiomars_budget_state` localStorage key stable.

When editing:

1. Keep the file self-contained (inline CSS/JS, hand-drawn SVG charts).
2. Preserve the boot-guard logic (`bootPhase`, `hasLocalEditSinceBoot`).
3. Preserve the data schema above; if it must change, bump `version` and write a migration in `normalizeState`.
4. Re-test with headless Chrome and `node --check` (commands in §9).
5. Update this file's **Status** line and **Session log**.

---

## 12. Session log

### 2026-12-09 — v1 planning + build

User brief: "another HTML like the Calendar one", a money-management/budgeting app with a general part for entering the money we have, how long it must last, graphs, and a journal for what was bought today. Then: make it look like a place where you study money / trading candles (Bitcoin-style), not a calm notes app.

Decisions made during planning:

- Look: dark money desk / exchange terminal; green/red candles; gold chrome; ticker tape; watchlist; monospace numbers; formula hints.
- Currency: configurable presets (user has AFN, others may use USD/etc.), not one universal currency.
- Period: support **both** monthly and custom date ranges.
- Money model: combine all three — money on hand + income entries + savings goal (to be refined later).
- Candles: **switchable** Balance OHLC ↔ Spending.
- No live BTC/network feed: style only, must stay offline.
- Files: new `Budget` folder + root note; Calendar untouched.

Built: the four files above, bridge matching the Calendar pattern, hand-rolled SVG candles/donut/trend, full ledger and allocation flows. Tested end-to-end (see §9).

Next likely session: use the app with real AFN data, then refine categories and decide on v2 priorities from §10.

### 2026-12-10 — v1.1 visual polish

User: the Budget app "isn't quiet nice yet" — inspect the existing Calendar HTML and play with the Budget look using it as reference.

Compared both files and found the Budget app was structurally sound but visually thinner than the Calendar: no hero, plain cards, no display type, no foil framing, no page hierarchy.

Applied, all inside `Kiomars-Budget.html`:

- body/sidebar texture, gold and clover radial washes, foil-framed panels and stat cards
- local serif display stack for period title, page titles, buttons and mode tabs (no Google Fonts — kept offline)
- gold gradient active tabs/buttons to match the Calendar's mode bar
- Terminal hero (period, live pulse, on-hand + Δ, elapsed bar, savings/pace footer)
- 3×2 stat grid; removed the duplicate "Money on Hand" card because the hero owns that number
- page mastheads on Allocation, Ledger, Charts, Settings
- watchlist ellipsis/min-width fix, topbar blur, responsive tuning at 1100/980/560

No schema, bridge, or storage changes. No Calendar file touched. Re-tested with headless Chrome (see §9).

### 2026-12-10 — release integration (kept on V1)

User: fold the Budget app into the existing unpublished release instead of creating a V2.

- `Reset/rules.json`: `Kiomars Budget.md` added to `managed`; `Budget/*budget-data.json` added to `exclude`.
- `Reset/kiomars.js`: added the Budget root note to `ZONES` and the budget data file to `DENY`, so publishing and updating obey the same safety rule.
- `Reset/dev/run-tests.mjs`: added Budget note, HTML, project-file and data-file refusal coverage.
- No version bump: `SCRIPT_VERSION` and `minScript` stay at `0.2.0`. No Calendar file touched.
