# 6 Architectural Layout Archetypes

Never default to a centered hero + 3 identical icon cards. Choose the structural archetype that mirrors the user's mental model and workflow.

---

## 1. Master-Detail Studio (`master-detail`)
- **Proportion**: `220px Nav Rail | 290px Item List | 1fr Focused Detail`
- **Best For**: Notes, knowledge bases, issue trackers, CRM, AI chat/document tools.
- **Structural Rules**:
  - Separate columns strictly with `1px solid var(--border-hairline)` — avoid wrapping each column in nested shadowed boxes.
  - Highlight the active list item with `--accent-subtle` fill and a `2px` left edge bar (`--accent`).
  - Keep independent vertical scrolling for the list and detail pane, with a sticky `52px` action header on top of the detail pane.
- **Responsive Collapse**: `< 1024px` collapses Nav Rail into a compact top strip or drawer; `< 768px` switches cleanly between List and Detail view.

## 2. Editorial Asymmetric Bento (`editorial-bento`)
- **Proportion**: `12-Column Grid (7+5, 8+4, 4+4+4)` with a dominant focal anchor.
- **Best For**: Executive summaries, portfolios, personal hubs, curated overviews.
- **Structural Rules**:
  - Establish ONE unmistakable primary focal module spanning `7` or `8` columns so the eye lands immediately.
  - Vary visual grammar across adjacent modules (e.g., typography lead + sparkline KPI + clean list), never repeating identical icon+title+text cards.
  - Use either a uniform `16px` gutter OR a seamless hairline-divided bento grid (`gap: 1px; background: var(--border-hairline)`).

## 3. Precision Data Cockpit (`data-cockpit`)
- **Proportion**: `48px Command Bar` + `4-Cell KPI Strip` + `70% Primary Canvas | 30% Live Inspector`
- **Best For**: Finance, analytics, ops monitoring, accounting, ERP/admin tools.
- **Structural Rules**:
  - Cap top KPI strip at 4 metrics; apply `font-variant-numeric: tabular-nums` and align deltas to the baseline.
  - Put global time range / filter segmented controls inside the `48px` top command bar rather than scattering filter bars across the page.
  - Use low-chroma semantic tones for positive/warning/danger deltas; never neon rainbow charts.

## 4. Focused Zen Canvas (`zen-canvas`)
- **Proportion**: `Single Centered Column (max-width: 760px–820px)` + `Slim 48px Header` + `Optional Floating Utility Pill`
- **Best For**: Writing, reading, study/flashcards, journaling, single-purpose focus apps.
- **Structural Rules**:
  - No sidebars. Protect line length at `62ch–74ch` for effortless reading.
  - Keep chrome visually recessed (`--ink-muted`) so content commands 90% of visual weight.
  - Place secondary controls in a minimal bottom floating dock or subtle hover reveal.

## 5. Command Split Workbench (`split-workbench`)
- **Proportion**: `52px Action Header` + `42% Structured Controls | 58% Live Output Preview`
- **Best For**: Generators, calculators, simulators, prompt/design studios, converters, code editors.
- **Structural Rules**:
  - Left pane holds grouped, scannable inputs (sliders, segmented controls, concise toggles) with clear `11px` mono section headers.
  - Right pane renders live immediate output on `--bg-surface` with sticky Copy / Export / Reset actions in the header.
  - Divide panes with a crisp `1px` vertical hairline, never floating double cards.

## 6. Spatial Index & Inspector (`index-inspector`)
- **Proportion**: `Sticky Search & Filter Bar` + `Fluid Auto-Fill Grid | 340px Docked Inspector`
- **Best For**: Galleries, asset libraries, product catalogs, design systems, visual databases.
- **Structural Rules**:
  - Keep catalog cards restrained: visual preview + title + at most 2 metadata points.
  - Display full details, parameters, and actions in the right-hand `320px–360px` docked inspector instead of interrupting browsing with repetitive pop-up modals.
  - Support instant keyboard/chip filtering with live result count in monospace (`tabular-nums`).
