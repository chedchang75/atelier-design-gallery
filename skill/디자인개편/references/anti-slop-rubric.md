# Anti-AI-Slop Guardrails & 10-Point Craft Audit

## Banned AI Clichés vs. High-Craft Replacements

| Dimension | Banned AI Cliché | Atelier High-Craft Replacement |
| :--- | :--- | :--- |
| **Color** | Purple-to-blue gradients (`#6366F1` → `#A855F7`), neon cyan on `#000000`, rainbow badges | 60-30-10 neutral hierarchy (mineral off-white / archival paper / stepped dark graphite) + 1 low-chroma accent |
| **Elevation** | Heavy blurred `box-shadow: 0 20px 40px rgba(0,0,0,0.12)` on every `rounded-2xl` box | Crisp `1px solid var(--border-hairline)`, subtle surface stepping, `inset 0 1px 0 rgba(255,255,255,0.05)` bevel in dark mode |
| **Layout** | Centered hero + 3 equal icon-cards + symmetric 4-box SaaS template | Domain-matched archetype (Master-Detail, Asymmetric Bento, 7:3 Cockpit, 780px Zen Canvas, 42:58 Split Workbench, Index & Inspector) |
| **Typography** | Generic Arial/default Inter, flat heading/body ratio, jagged Korean line wraps, jittering numbers | Curated KR+Latin+Mono pairing, negative display tracking (`-0.03em`), `word-break: keep-all`, `tabular-nums` |
| **Iconography** | Emojis (`🚀`, `✨`, `🔥`, `📊`) used as UI icons | Consistent `1.5px` stroke monochrome inline SVGs (`fill="none"`, `stroke="currentColor"`) |
| **Motion** | Bouncy `transform: scale(1.05)` card hovers, perpetual pulsing status dots | Crisp `140–220ms cubic-bezier(0.2, 0, 0, 1)` color/border/opacity transitions, accessible `focus-visible` outlines |

---

## 10-Point Pre-Ship Craft Audit

Verify every HTML app against these 10 gates before delivering:

1. **Color Discipline**: Zero purple-blue gradients; zero pure `#000` dark canvas; strict 60-30-10 hierarchy.
2. **Accent Restraint**: Brand accent occupies ≤10% of viewport area (primary CTA, active indicators only).
3. **Contrast Verification**: Body ink ≥4.5:1, secondary/UI controls ≥3:1 (WCAG AA+).
4. **Surface Materiality**: Depth established through 1px hairlines and 2–3 subtle surface tones rather than muddy shadows.
5. **Layout Fitness**: Chosen layout directly serves the app's primary workflow with a clear focal hierarchy.
6. **Korean Type Hygiene**: `word-break: keep-all`, KR body `line-height: 1.6–1.72`, optical negative display tracking.
7. **Numeric Precision**: All KPIs, timestamps, prices, and table columns use `font-variant-numeric: tabular-nums`.
8. **Icon Consistency**: Zero emoji UI icons; all SVG icons share uniform stroke weight (`1.5px`) and optical sizing.
9. **Interactive Completeness**: Real state transitions for hover, active, selected, focus-visible, empty states, and working controls (zero dead buttons).
10. **Responsive Integrity**: Clean layout behavior at Desktop (`1280px+`), Tablet (`768px`), and Mobile (`390px`) with zero horizontal overflow.
