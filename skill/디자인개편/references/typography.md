# Korean + Latin + Mono Typography Systems

Great HTML typography combines **optical scale contrast**, **Korean line-break hygiene**, and **tabular numeric discipline**.

## Mandatory Universal Typography Rules
```css
html, body {
  word-break: keep-all;          /* Prevents awkward mid-word Korean splits */
  overflow-wrap: break-word;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
h1, h2, h3 {
  line-height: 1.18;
  letter-spacing: -0.025em;      /* Tighter optical tracking for large display */
}
.micro-label {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;        /* Generous tracking for uppercase labels */
  text-transform: uppercase;
}
.num, table td[data-numeric] {
  font-variant-numeric: tabular-nums;
}
```

---

## 6 Curated Pairings

### 1. Swiss Neo-Grotesque (`swiss-grotesk`)
- **Display & Body**: `'Pretendard Variable', 'Pretendard', 'Inter', sans-serif` (Display weight `600`, tracking `-0.03em`, body line-height `1.62`)
- **Mono**: `'JetBrains Mono', monospace`
- **Best For**: SaaS, productivity, dashboards, precision utilities.
- **CDN**:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" />
```

### 2. Editorial Contrast (`editorial-contrast`)
- **Display**: `'Instrument Serif', 'Noto Serif KR', Georgia, serif` (weight `400`, tracking `-0.02em`)
- **Body**: `'Pretendard Variable', 'Pretendard', sans-serif` (line-height `1.70`)
- **Mono**: `'JetBrains Mono', monospace`
- **Best For**: Editorial apps, essays, reading rooms, archival portfolios.
- **CDN**:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Noto+Serif+KR:wght@400;600&family=JetBrains+Mono:wght@400;500&display=swap" />
```

### 3. Technical Instrument (`technical-mono`)
- **Display**: `'Space Grotesk', 'IBM Plex Sans KR', sans-serif` (weight `600`, tracking `-0.03em`)
- **Body**: `'IBM Plex Sans KR', 'Pretendard', sans-serif` (line-height `1.58`)
- **Mono**: `'JetBrains Mono', monospace`
- **Best For**: Developer tools, calculators, hardware-inspired utilities, AI studios.
- **CDN**:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap" />
```

### 4. Warm Humanist (`warm-humanist`)
- **Display**: `'Fraunces', 'Gowun Batang', serif` (weight `500`, tracking `-0.02em`)
- **Body**: `'Pretendard Variable', 'Pretendard', sans-serif` (line-height `1.72`)
- **Mono**: `'JetBrains Mono', monospace`
- **Best For**: Journaling, wellness, habit trackers, calm learning apps.
- **CDN**:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Gowun+Batang:wght@400;700&family=JetBrains+Mono:wght@400&display=swap" />
```

### 5. Gallery Contemporary (`gallery-modern`)
- **Display**: `'Plus Jakarta Sans', 'Pretendard Variable', sans-serif` (weight `600`, tracking `-0.035em`)
- **Body**: `'Pretendard Variable', 'Pretendard', sans-serif` (line-height `1.64`)
- **Mono**: `'DM Mono', 'JetBrains Mono', monospace`
- **Best For**: Contemporary Korean minimalism, galleries, curation tools.
- **CDN**:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" />
```

### 6. Monograph Classic (`monograph-serif`)
- **Display**: `'Cormorant Garamond', 'Noto Serif KR', serif` (weight `500`, tracking `-0.015em`)
- **Body**: `'IBM Plex Sans KR', 'Pretendard', sans-serif` (line-height `1.68`)
- **Mono**: `'JetBrains Mono', monospace`
- **Best For**: Luxury dark editorial, asset dashboards, private collections.
- **CDN**:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Sans+KR:wght@400;500&family=JetBrains+Mono:wght@400&family=Noto+Serif+KR:wght@400;600&display=swap" />
```
