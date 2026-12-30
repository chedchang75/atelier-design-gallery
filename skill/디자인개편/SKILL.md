---
name: 디자인개편
description: >-
  HTML 앱의 AI티를 제거하고 고급 건축적 포맷·구도·컬러·한글 타이포그래피를 추천·적용하는 디자인 개편 스킬(/디자인개편).
  Use whenever the user invokes /디자인개편 or asks to design, build, restyle, or polish an HTML web app, dashboard, utility, tool, landing page, or interactive prototype, or asks for format, layout, typography, and color recommendations, or wants to add/manage styles in their design gallery.
---

# 디자인개편 — Bespoke HTML App Design System (Atelier Protocol)

Use this skill to deliver museum-grade, non-AI-cliché HTML applications with domain-matched layouts, restrained 60-30-10 color materiality, refined Korean+Latin typography, and tactile micro-interactions.

## Instant Shortcut Command: `/디자인개편 갤러리`

If the user invokes `/디자인개편 갤러리` (or `/디자인개편 갤러리 열어줘`, `/디자인개편 갤러리 보기`, `/디자인개편 gallery`, optionally followed by a style name):
- **Do NOT run the 5-phase app build workflow.**
- Determine the target URL:
  - Default: `https://chedchang75.github.io/atelier-design-gallery/`
  - If a specific style ID or name is mentioned (e.g., `/디자인개편 갤러리 서울 갤러리`), resolve its `id` from `catalog/styles.json` and open `https://chedchang75.github.io/atelier-design-gallery/showcase.html?style=<id>`.
- **Immediately open the URL in the user's browser**:
  - Windows (`pwsh`): `Start-Process "<URL>"`
  - macOS: `open "<URL>"`
  - Linux: `xdg-open "<URL>"`
  *(If shell launching is unavailable in a remote/cloud environment, delegate to the `browser` subagent or present the clickable link directly.)*
- Reply concisely with the clickable GitHub Pages URL so the user can also tap it on mobile or bookmark it.

---

## Single Source of Truth (Cross-Environment Local + GitHub Sync)

This skill connects to the user's live **ATELIER Design Style Gallery**, hosted on GitHub so it works identically in **any environment (PC, Mac, Linux, Cloud, Mobile)**:

- **Live Web Gallery (PC & Mobile)**: `https://chedchang75.github.io/atelier-design-gallery/`
- **Remote Canonical Catalog (JSON)**: `https://raw.githubusercontent.com/chedchang75/atelier-design-gallery/main/catalog/styles.json`
- **GitHub Repository**: `https://github.com/chedchang75/atelier-design-gallery`
- **Local Workspace Path (Windows primary PC)**: `C:\Vibecoding\프로그램 양식 갤러리\`

### Mandatory Catalog Resolution Order
Whenever `/디자인개편` is invoked, resolve the latest style catalog in this exact order:
1. **Local Fast Path (if present)**: Check if `C:\Vibecoding\프로그램 양식 갤러리\catalog\styles.json` exists locally and read it.
2. **Remote GitHub Source (any other machine/environment)**: Fetch `https://raw.githubusercontent.com/chedchang75/atelier-design-gallery/main/catalog/styles.json` (e.g., via `curl -fsSL` or `Invoke-RestMethod`) to get the latest 14+ styles, `favorite: true` priorities, and personal `note` entries.
3. **Offline Fallback**: Use bundled [palettes.md](./references/palettes.md) if neither local nor network access is available.

### Style Priority & Gallery Management Rule
- Prioritize styles marked `"favorite": true` when tied on domain fit, and honor any user `"note"` attached to a chosen style.
- When proposing styles to the user, include the clickable live preview URL (`https://chedchang75.github.io/atelier-design-gallery/showcase.html?style=<id>` or main gallery URL) so the user can immediately inspect on PC or mobile.
- **If the user asks to add, edit, or remove a style in the gallery** (e.g., `/디자인개편 갤러리에 새 스타일 추가해줘`):
  1. Update `catalog/styles.json` with WCAG AA+/AAA verified 60-30-10 tokens.
  2. Run `node scripts/sync-catalog.js` to regenerate standalone `index.html`, `catalog/styles-bundle.js`, and `demos/*.html`.
  3. Commit and push to `origin main` so every other environment and the mobile GitHub Pages gallery update automatically.

---

## 5-Phase Execution Workflow

### Phase 1: Classify the App (4-Axis Diagnosis)
Classify the user's request along 4 axes:
1. **Domain**: `productivity` | `analytics` | `editorial` | `utility` | `developer` | `creative` | `personal` | `showcase` | `education`
2. **Density**: `zen` (low, calm focus) | `balanced` (standard workspace) | `cockpit` (high-density data/monitoring)
3. **Mood / Polarity**: `crisp` | `warm` | `editorial` | `tactile` | `calm` | `precision` | `dark` | `luxury`
4. **Primary Interaction**: `create` (inputs → live output) | `monitor` (KPIs & charts) | `read` (focused reading/writing) | `browse` (catalog & filtering) | `overview` (summary hub)

### Phase 2: Propose Optimized Style Directions (User-Facing)
- **If the user has NOT locked a visual style and is starting a new app**:
  Read `catalog/styles.json` (local or GitHub raw) and [layouts.md](./references/layouts.md), then present **2 to 3 sharply differentiated Directions** (putting the best domain fit first as **(Recommended)**):
  - **Direction name** = `[Palette] × [Layout Archetype] × [Typography]`
  - **Why it fits** (1 crisp sentence tied to domain, workflow, and any user memo)
  - **Visual DNA**: Canvas / Surface / Accent hex trio + surface materiality + clickable live preview link (`https://chedchang75.github.io/atelier-design-gallery/showcase.html?style=<id>`).
- **If the user asked to build immediately / autonomously** OR already chose a style:
  Select the #1 domain-matched style from `catalog/styles.json`, state the chosen **Design Spec** in 3 lines, and proceed directly to Phase 3.

### Phase 3: Token-First Implementation
Read matching specs from `catalog/styles.json`, [layouts.md](./references/layouts.md), and [typography.md](./references/typography.md).
1. Declare semantic `:root` tokens first (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--border-hairline`, `--border-strong`, `--accent`, `--accent-ink`, `--accent-subtle`, `--radius-*`, `--shadow-*`, `--font-display`, `--font-sans`, `--font-mono`).
2. Load real web fonts (`Pretendard Variable` / `IBM Plex Sans KR` + curated Latin display + `JetBrains Mono` / `DM Mono`).
3. Build real CSS Grid/Flex proportions from `layouts.md`.
4. Use crisp inline SVG icons (`stroke-width="1.5"`, `fill="none"`, `stroke="currentColor"`) — never emojis as UI icons.

### Phase 4: Enforce Anti-AI-Slop Guardrails
Cross-check against [anti-slop-rubric.md](./references/anti-slop-rubric.md):
- Zero purple/indigo-to-cyan gradients or neon glow shadows.
- Zero pure `#000000` dark backgrounds or flat unlayered `#FFFFFF` walls.
- Zero `transform: scale(1.05)` bouncy card hovers or gratuitous pulse animations.
- Every visible control must perform real state transitions (zero dead buttons).

### Phase 5: 10-Point Pre-Ship Craft Audit
Verify all 10 gates in [anti-slop-rubric.md](./references/anti-slop-rubric.md) before delivering.

---

## Quick 14-Style Domain Routing Matrix

| App Type | #1 Recommended Style | #2 Alternative | Layout Archetype |
| :--- | :--- | :--- | :--- |
| Productivity / SaaS / Task Manager | **Swiss Porcelain** | Clinical Lab | Master-Detail Studio |
| Finance / Analytics / ERP (Light) | **Nordic Slate** | Swiss Porcelain | Precision Data Cockpit |
| Quant / Trading / Ops Telemetry (Dark) | **Quant Terminal** | Obsidian Precision | Precision Data Cockpit |
| Developer Tool / AI Workspace | **Obsidian Precision** | Carbon Audio | Command Split Workbench |
| Audio / Video / Media / Synth Studio | **Carbon Audio** | Braun Tactile | Command Split Workbench |
| Calculator / Timer / Hardware Utility | **Braun Tactile** | Swiss Porcelain | Command Split Workbench |
| Writing / Essay / Digital Magazine | **Editorial Paper** | Kyoto Matcha | Editorial Asymmetric Bento |
| Study / Language / Mindful Learning | **Kyoto Matcha** | Botanical Ink | Focused Zen Canvas |
| Habit / Journal / Wellness | **Botanical Ink** | Editorial Paper | Focused Zen Canvas |
| Medical / Biotech / Research Tool | **Clinical Lab** | Nordic Slate | Master-Detail Studio |
| Boutique Shop / Brand / Booking | **Studio Terracotta** | Seoul Gallery | Spatial Index & Inspector |
| Korean Portfolio / Exhibition / Catalog | **Seoul Gallery** | Bauhaus Print | Spatial Index & Inspector |
| Bold Creative Agency / Poster Showcase | **Bauhaus Print** | Editorial Paper | Editorial Asymmetric Bento |
| Luxury Wealth / Dark Monograph | **Midnight Editorial** | Obsidian Precision | Editorial Asymmetric Bento |
