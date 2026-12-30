/**
 * ATELIER — Interactive HTML App Design Gallery & Live Remix Studio
 */
(() => {
  const DATA = window.ATELIER_DATA;
  if (!DATA) return;

  const state = {
    activeView: "recommender",
    // Diagnostic axes
    diagnosis: {
      appGoal: "",
      domain: "productivity",
      density: "balanced",
      mood: "crisp",
      interaction: "read"
    },
    // Active design combo in Studio & Export
    paletteId: "swiss-porcelain",
    layoutId: "master-detail",
    typoId: "swiss-grotesk",
    // Studio UI controls
    compareMode: "atelier", // 'atelier' | 'slop'
    viewport: "desktop",    // 'desktop' | 'tablet' | 'mobile'
    galleryFilter: "all",
    galleryQuery: "",
    exportTab: "prompt",
    memoEditingId: null,
    pendingDeleteId: null,
    fullShowcaseOpen: false,
    // Interactive mini-app states inside Live Preview
    pv: {
      selectedDoc: 0,
      timeframe: "1M",
      zenFocus: false,
      monthlySave: 120,
      years: 10,
      rate: 6.5,
      selectedAsset: 0,
      assetFilter: "all"
    },
    // Audit checklist state
    auditChecked: new Set()
  };

  const getPalette = (id = state.paletteId) => {
    const all = DATA.getPalettes();
    return all.find((p) => p.id === id) || all[0];
  };
  const getLayout = (id = state.layoutId) => DATA.layouts.find((l) => l.id === id) || DATA.layouts[0];
  const getTypo = (id = state.typoId) => DATA.typographies.find((t) => t.id === id) || DATA.typographies[0];

  /* ------------------------------------------------------------------------
     Utility: Toast & Escape
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Navigation & Header Sync
     ------------------------------------------------------------------------ */
  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === `view-${viewName}`);
    });
    if (viewName === "studio") renderStudio();
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { window.scrollTo(0, 0); }
  }

  function syncHeaderCombo() {
    const p = getPalette();
    const l = getLayout();
    document.getElementById("headerComboSwatch").style.background = p.tokens.accent;
    document.getElementById("headerComboText").textContent = `${p.name} · ${l.nameKr}`;
    const heroCountEl = document.getElementById("heroStyleCount");
    if (heroCountEl) heroCountEl.textContent = String(DATA.getPalettes().length).padStart(2, "0");
  }

  /* ------------------------------------------------------------------------
     VIEW 01: Smart Recommender
     ------------------------------------------------------------------------ */
  function renderMiniThumb(palette, layout) {
    const t = palette.tokens;
    return `
      <div class="rec-thumb" style="background:${t.bgCanvas}; color:${t.inkPrimary};">
        <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--font-mono-host); font-size:9.5px; color:${t.inkMuted}; letter-spacing:0.08em;">
          <span>${palette.polarity.toUpperCase()}</span>
          <span>${layout.id.toUpperCase()}</span>
        </div>
        <div style="margin:12px 0; background:${t.bgSurface}; border:1px solid ${t.borderHairline}; border-radius:${t.radiusMd}; padding:12px; box-shadow:${t.shadowCard};">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="width:48%; height:7px; border-radius:2px; background:${t.inkPrimary}; opacity:0.85;"></span>
            <span style="width:18px; height:7px; border-radius:2px; background:${t.accent};"></span>
          </div>
          <div style="width:76%; height:5px; border-radius:2px; background:${t.inkSecondary}; opacity:0.35; margin-bottom:5px;"></div>
          <div style="width:58%; height:5px; border-radius:2px; background:${t.inkSecondary}; opacity:0.22; margin-bottom:10px;"></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <div style="height:24px; border-radius:${t.radiusSm}; background:${t.bgElevated}; border:1px solid ${t.borderHairline};"></div>
            <div style="height:24px; border-radius:${t.radiusSm}; background:${t.accentSubtle}; border:1px solid ${t.borderHairline};"></div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11px; font-weight:600; color:${t.inkPrimary};">${palette.nameKr}</span>
          <span style="display:inline-block; width:20px; height:6px; border-radius:2px; background:${t.accent};"></span>
        </div>
      </div>
    `;
  }

  function renderRecommender() {
    const { domain, density, mood, interaction } = state.diagnosis;
    document.getElementById("recContextSummary").textContent =
      `${domain.toUpperCase()} · ${density.toUpperCase()} · ${mood.toUpperCase()}`;

    const recs = DATA.recommend(state.diagnosis);
    const container = document.getElementById("recCardsContainer");

    container.innerHTML = recs
      .map((rec, idx) => {
        const { palette: p, layout: l, typo: ty, score, reasons } = rec;
        const t = p.tokens;
        const isTop = idx === 0;
        return `
          <article class="rec-card ${isTop ? "is-top" : ""}">
            ${renderMiniThumb(p, l)}
            <div class="rec-body">
              <div>
                <div class="rec-head">
                  <div>
                    <div class="rec-rank-row">
                      <span class="rank-pill ${isTop ? "is-primary" : ""}">${isTop ? "RECOMMENDED #1" : `ALTERNATIVE #${idx + 1}`}</span>
                      <span class="mono-meta">${p.inspiration}</span>
                    </div>
                    <h3 class="rec-title">${p.name} × ${l.nameKr}</h3>
                    <p class="rec-subtitle">${p.tagline}</p>
                  </div>
                  <div class="match-score num">${score}% MATCH</div>
                </div>

                <div class="rec-spec-strip" style="margin-top:14px;">
                  <div class="spec-kv"><span>레이아웃</span><strong>${l.gridRatio}</strong></div>
                  <div class="spec-kv"><span>타이포</span><strong>${ty.nameKr}</strong></div>
                  <div class="spec-kv"><span>액센트</span><strong class="pv-mono">${t.accent}</strong></div>
                </div>

                <ul class="rec-reasons" style="margin-top:12px;">
                  ${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
                </ul>
              </div>

              <div class="rec-actions">
                <div class="swatch-row" title="Canvas / Surface / Elevated / Ink / Accent">
                  <span class="swatch-chip" style="background:${t.bgCanvas}"></span>
                  <span class="swatch-chip" style="background:${t.bgSurface}"></span>
                  <span class="swatch-chip" style="background:${t.bgElevated}"></span>
                  <span class="swatch-chip" style="background:${t.inkPrimary}"></span>
                  <span class="swatch-chip" style="background:${t.accent}"></span>
                </div>
                <div class="rec-btn-group">
                  <button class="btn btn-secondary" data-apply-studio="${p.id}|${l.id}|${ty.id}" type="button">
                    스튜디오 미리보기
                  </button>
                  <button class="btn btn-primary" data-apply-export="${p.id}|${l.id}|${ty.id}" type="button">
                    프롬프트·토큰 복사
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     VIEW 02: Curated Gallery & Personal Collection Manager
     ------------------------------------------------------------------------ */
  function renderGallery() {
    const filter = state.galleryFilter;
    const q = state.galleryQuery.trim().toLowerCase();
    const all = DATA.getPalettes();

    const filtered = all.filter((p) => {
      if (filter === "favorite" && !p.favorite) return false;
      if (filter === "custom" && !p.custom) return false;
      if ((filter === "light" || filter === "dark") && p.polarity !== filter) return false;
      if (filter === "editorial" && !(p.moods.includes("editorial") || p.moods.includes("warm") || p.moods.includes("luxury"))) return false;
      if (filter === "precision" && !(p.moods.includes("precision") || p.moods.includes("crisp") || p.moods.includes("tactile"))) return false;

      if (q) {
        const hay = `${p.name} ${p.nameKr} ${p.category || ""} ${p.tagline} ${p.inspiration} ${p.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("galleryCount").textContent = `${String(filtered.length).padStart(2, "0")} / ${String(all.length).padStart(2, "0")} STYLES`;

    const grid = document.getElementById("galleryGrid");
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="gallery-empty">
          <strong>조건에 맞는 스타일이 없습니다.</strong>
          <p style="margin:8px 0 0; font-size:13px;">필터를 초기화하거나 상단의 <strong>새 스타일 등록</strong>으로 나만의 스타일을 추가해 보세요.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((p, idx) => {
        const t = p.tokens;
        const typo = getTypo(p.recommendedTypo);
        const layout = getLayout(p.recommendedLayout);
        const num = String(idx + 1).padStart(2, "0");
        const isConfirmDel = state.pendingDeleteId === p.id;
        return `
          <article class="gallery-card">
            <div class="specimen-stage" style="background:${t.bgCanvas}; color:${t.inkPrimary};">
              <div class="specimen-top" style="color:${t.inkMuted};">
                <span>${num} / ${escapeHtml(p.name.toUpperCase())}</span>
                <span>${p.polarity.toUpperCase()} · ${escapeHtml(layout.nameKr)}</span>
              </div>

              <div class="specimen-mini-ui">
                <div class="specimen-box" style="background:${t.bgSurface}; border:1px solid ${t.borderHairline}; border-radius:${t.radiusMd}; box-shadow:${t.shadowCard};">
                  <div style="font-family:${typo.monoFont}; font-size:9.5px; letter-spacing:0.08em; color:${t.inkMuted};">${typo.sampleSub}</div>
                  <div style="font-family:${typo.displayFont}; font-weight:${typo.displayWeight}; letter-spacing:${typo.displayTracking}; font-size:18px; line-height:1.22; color:${t.inkPrimary};">
                    ${typo.sampleTitle}
                  </div>
                  <span class="specimen-cta" style="background:${t.accent}; color:${t.accentInk}; border-radius:${t.radiusSm};">핵심 실행 버튼</span>
                </div>

                <div class="specimen-box" style="background:${t.bgSurface}; border:1px solid ${t.borderHairline}; border-radius:${t.radiusMd}; box-shadow:${t.shadowCard}; justify-content:space-between;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:11px; color:${t.inkSecondary};">월간 정밀 지표</span>
                    <span style="font-family:${typo.monoFont}; font-size:10.5px; color:${t.statusPositive};">+14.2%</span>
                  </div>
                  <div style="font-family:${typo.monoFont}; font-size:21px; font-weight:500; font-variant-numeric:tabular-nums; color:${t.inkPrimary};">
                    ₩48,920
                  </div>
                  <div style="display:flex; gap:4px; align-items:flex-end; height:26px;">
                    ${[35, 52, 46, 68, 60, 88, 96]
                      .map(
                        (h, i) =>
                          `<span style="flex:1; height:${h}%; border-radius:2px; background:${i === 6 ? t.accent : t.bgElevated};"></span>`
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </div>

            <div class="gallery-card-meta">
              <div class="gallery-card-title-row">
                <div>
                  <div class="card-badge-row" style="margin-bottom:5px;">
                    <span class="cat-badge ${p.custom ? "is-custom" : ""}">${p.custom ? "CUSTOM" : escapeHtml(p.category || "STANDARD")}</span>
                    <span class="mono-meta">${escapeHtml(p.inspiration.split("·")[0].trim())}</span>
                  </div>
                  <h3 class="gallery-card-title">${escapeHtml(p.name)} <span style="font-weight:400; color:var(--host-ink-3); font-size:13.5px;">${escapeHtml(p.nameKr)}</span></h3>
                </div>
                <div style="display:flex; gap:5px; align-items:center;">
                  <button class="fav-btn ${p.favorite ? "is-fav" : ""}" data-toggle-fav="${p.id}" type="button" title="즐겨찾기 토글" aria-label="즐겨찾기">
                    ${p.favorite ? "★" : "☆"}
                  </button>
                  ${p.custom ? `<button class="fav-btn" data-delete-custom="${p.id}" type="button" title="커스텀 스타일 삭제" aria-label="삭제" style="${isConfirmDel ? "width:auto; padding:0 8px; font-size:11px; color:var(--host-seal); border-color:var(--host-seal);" : ""}">${isConfirmDel ? "삭제 확인" : "×"}</button>` : ""}
                </div>
              </div>
              <p class="gallery-card-tagline">${escapeHtml(p.tagline)}</p>

              <ul class="trait-list">
                ${p.traits.map((tr) => `<li>${escapeHtml(tr)}</li>`).join("")}
              </ul>

              <div class="memo-bar">
                <span>${p.note ? `<strong>메모:</strong> ${escapeHtml(p.note)}` : `<span style="color:var(--host-ink-3);">메모 없음 — 적용할 프로젝트나 취향을 남겨두세요</span>`}</span>
                <button class="memo-edit-btn" data-edit-note="${p.id}" type="button">${p.note ? "수정" : "+ 메모"}</button>
              </div>

              <div class="gallery-card-foot">
                <div class="hex-strip">
                  <span class="hex-pill"><span class="hex-dot" style="background:${t.bgCanvas}"></span>${t.bgCanvas}</span>
                  <span class="hex-pill"><span class="hex-dot" style="background:${t.accent}"></span>${t.accent}</span>
                </div>
                <div class="rec-btn-group">
                  <button class="btn btn-ghost" data-open-full="${p.id}|${p.recommendedLayout}|${p.recommendedTypo}" type="button">풀페이지 ↗</button>
                  <button class="btn btn-secondary" data-apply-studio="${p.id}|${p.recommendedLayout}|${p.recommendedTypo}" type="button">믹스</button>
                  <button class="btn btn-primary" data-apply-export="${p.id}|${p.recommendedLayout}|${p.recommendedTypo}" type="button">추출</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     VIEW 03: Live Remix Studio
     ------------------------------------------------------------------------ */
  function renderStudioRail() {
    const pal = getPalette();
    const lay = getLayout();

    document.getElementById("studioPaletteHex").textContent = pal.tokens.accent;
    document.getElementById("studioLayoutRatio").textContent = lay.gridRatio;
    document.getElementById("studioSpecSummary").textContent = `${pal.name} × ${lay.name}`;

    // Palettes
    document.getElementById("studioPaletteList").innerHTML = DATA.getPalettes()
      .map((p) => {
        const sel = p.id === state.paletteId;
        return `
          <button class="rail-item ${sel ? "is-selected" : ""}" data-studio-palette="${p.id}" type="button">
            <div class="rail-item-main">
              <div class="mini-palette-chip">
                <span style="background:${p.tokens.bgCanvas}"></span>
                <span style="background:${p.tokens.accent}"></span>
              </div>
              <div style="min-width:0;">
                <div class="rail-item-title">${p.nameKr}</div>
                <div class="rail-item-sub">${p.name} · ${p.polarity}</div>
              </div>
            </div>
          </button>
        `;
      })
      .join("");

    // Layouts
    document.getElementById("studioLayoutList").innerHTML = DATA.layouts
      .map((l) => {
        const sel = l.id === state.layoutId;
        return `
          <button class="rail-item ${sel ? "is-selected" : ""}" data-studio-layout="${l.id}" type="button">
            <div style="min-width:0;">
              <div class="rail-item-title">${l.nameKr}</div>
              <div class="rail-item-sub">${l.gridRatio}</div>
            </div>
          </button>
        `;
      })
      .join("");

    // Typographies
    document.getElementById("studioTypoList").innerHTML = DATA.typographies
      .map((ty) => {
        const sel = ty.id === state.typoId;
        return `
          <button class="rail-item ${sel ? "is-selected" : ""}" data-studio-typo="${ty.id}" type="button">
            <div style="min-width:0;">
              <div class="rail-item-title">${ty.nameKr}</div>
              <div class="rail-item-sub">${ty.bestFor}</div>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function buildSlopHtml() {
    return `
      <div class="slop-app">
        <div class="slop-hero">
          <div style="font-size:12px; opacity:0.9; margin-bottom:6px;">✨ AI POWERED DASHBOARD ✨</div>
          <h2 style="margin:0 0 8px; font-size:26px;">🚀 차세대 스마트 워크스페이스</h2>
          <p style="margin:0 0 16px; font-size:13px; opacity:0.92;">혁신적인 AI 기술로 당신의 생산성을 10배 높여보세요!</p>
          <button style="background:#fff; color:#6366f1; border:none; border-radius:999px; padding:10px 22px; font-weight:700; cursor:pointer;">지금 바로 시작하기 👉</button>
        </div>
        <div class="slop-cards">
          <div class="slop-card">
            <div style="font-size:28px; margin-bottom:8px;">📊</div>
            <h3 style="margin:0 0 6px; font-size:15px;">실시간 분석</h3>
            <p style="margin:0; font-size:12.5px; color:#64748b;">강력한 인사이트를 한눈에 확인하고 빠르게 결정하세요.</p>
          </div>
          <div class="slop-card">
            <div style="font-size:28px; margin-bottom:8px;">⚡</div>
            <h3 style="margin:0 0 6px; font-size:15px;">초고속 자동화</h3>
            <p style="margin:0; font-size:12.5px; color:#64748b;">복잡한 반복 작업을 원클릭으로 완벽하게 처리합니다.</p>
          </div>
          <div class="slop-card">
            <div style="font-size:28px; margin-bottom:8px;">🔥</div>
            <h3 style="margin:0 0 6px; font-size:15px;">스마트 협업</h3>
            <p style="margin:0; font-size:12.5px; color:#64748b;">팀원들과 실시간으로 소통하며 목표를 달성하세요.</p>
          </div>
        </div>
        <div class="slop-callout">
          <strong>AI-Slop 진단:</strong> 보라-시안 그라데이션, 과도한 <code>rounded-2xl</code> + 흐린 블러 그림자, 이모지 UI 아이콘(🚀📊⚡🔥), 뻔한 중앙 정렬 3단 균등 카드, 도메인 특성 없는 일반 문구가 전형적인 'AI가 만든 티'를 발생시킵니다. 상단에서 <strong>Atelier 고급 양식</strong>으로 전환해 차이를 확인하세요.
        </div>
      </div>
    `;
  }

  function buildAtelierPreviewHtml(palette, layout, typo) {
    const t = palette.tokens;
    const styleVars = `
      --p-canvas:${t.bgCanvas};
      --p-surface:${t.bgSurface};
      --p-elevated:${t.bgElevated};
      --p-subtle:${t.bgSubtle};
      --p-ink-1:${t.inkPrimary};
      --p-ink-2:${t.inkSecondary};
      --p-ink-3:${t.inkMuted};
      --p-border:${t.borderHairline};
      --p-border-strong:${t.borderStrong};
      --p-accent:${t.accent};
      --p-accent-ink:${t.accentInk};
      --p-accent-subtle:${t.accentSubtle};
      --p-pos:${t.statusPositive};
      --p-warn:${t.statusWarn};
      --p-danger:${t.statusDanger};
      --p-rad-sm:${t.radiusSm};
      --p-rad-md:${t.radiusMd};
      --p-rad-lg:${t.radiusLg};
      --p-shadow-card:${t.shadowCard};
      --p-font-display:${typo.displayFont};
      --p-font-body:${typo.bodyFont};
      --p-font-mono:${typo.monoFont};
      --p-display-weight:${typo.displayWeight};
      --p-display-tracking:${typo.displayTracking};
      --p-leading:${typo.bodyLineHeight};
    `;

    let inner = "";

    if (layout.id === "master-detail") {
      const docs = [
        {
          id: "ARC-104",
          title: "2026 Q4 제품 디자인 시스템 개편안",
          tag: "설계 확정",
          date: "12.31",
          body: "모든 핵심 화면의 깊이 체계를 드롭 섀도우에서 1px 헤어라인과 3단계 표면 명도 계단으로 전환했습니다. 단일 브랜드 액센트는 화면 면적 10% 이하로 제한하여 주요 실행 액션의 시인성을 극대화합니다.",
          metrics: [["컴포넌트 정합성", "98.4%"], ["대비 기준", "WCAG AAA"], ["남은 검수", "02건"]]
        },
        {
          id: "ARC-105",
          title: "한글 타이포그래피 조판 규칙 및 수치 정렬",
          tag: "검토 중",
          date: "12.29",
          body: "한글 어절 단절을 방지하는 word-break: keep-all과 1.64 행간을 기본값으로 잠그고, 모든 지표·테이블·타임스탬프에 tabular-nums를 강제해 스크롤 시 숫자 떨림을 제거했습니다.",
          metrics: [["본문 행간", "1.64"], ["헤드라인 자간", "-0.03em"], ["수치 정렬", "Tabular"]]
        },
        {
          id: "ARC-106",
          title: "키보드 퍼스트 커맨드 팔레트 인터랙션",
          tag: "초안",
          date: "12.26",
          body: "마우스 이동 없이 ⌘K로 모든 문서 이동과 필터 전환을 처리할 수 있도록 포커스 링과 140ms 감속 트랜지션(cubic-bezier 0.2, 0, 0, 1)을 설계했습니다.",
          metrics: [["응답 지연", "14ms"], ["모션 커브", "0.2,0,0,1"], ["단축키 커버", "24종"]]
        }
      ];
      const activeDoc = docs[state.pv.selectedDoc] || docs[0];
      inner = `
        <div class="pv-master-detail">
          <aside class="pv-md-nav">
            <div class="pv-micro" style="padding:4px 10px 10px;">WORKSPACE</div>
            <button class="pv-nav-btn is-active" type="button"><span>설계 문서</span><span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">03</span></button>
            <button class="pv-nav-btn" type="button"><span>디자인 토큰</span><span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">18</span></button>
            <button class="pv-nav-btn" type="button"><span>검수 아카이브</span><span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">10</span></button>
            <div style="margin-top:auto; padding:10px; border-top:1px solid var(--p-border); font-size:11px; color:var(--p-ink-3);">
              <div class="pv-mono">⌘K 빠른 이동</div>
            </div>
          </aside>

          <div class="pv-md-list">
            <div class="pv-topbar" style="background:transparent;">
              <span class="pv-micro">DOCUMENTS · 03</span>
              <span class="pv-pill is-accent">LIVE</span>
            </div>
            ${docs
              .map(
                (d, i) => `
              <button class="pv-list-item ${i === state.pv.selectedDoc ? "is-active" : ""}" data-pv-doc="${i}" type="button">
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                  <span class="pv-mono" style="font-size:10.5px; color:var(--p-ink-3);">${d.id}</span>
                  <span class="pv-mono" style="font-size:10.5px; color:var(--p-ink-3);">${d.date}</span>
                </div>
                <div style="font-size:13px; font-weight:600; line-height:1.38; margin-bottom:6px;">${d.title}</div>
                <span class="pv-pill">${d.tag}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <div class="pv-md-detail">
            <div class="pv-topbar">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">${activeDoc.id}</span>
                <span class="pv-pill is-accent">${activeDoc.tag}</span>
              </div>
              <div style="display:flex; gap:8px;">
                <button class="pv-btn pv-btn-outline" type="button">히스토리</button>
                <button class="pv-btn pv-btn-accent" type="button">변경사항 게시</button>
              </div>
            </div>
            <div style="padding:28px 30px; flex:1;">
              <div class="pv-micro" style="margin-bottom:8px;">SPECIFICATION DOCUMENT</div>
              <h2 style="font-size:26px; margin-bottom:14px;">${activeDoc.title}</h2>
              <p style="color:var(--p-ink-2); font-size:13.5px; max-width:58ch; margin:0 0 24px;">${activeDoc.body}</p>
              <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; padding-top:20px; border-top:1px solid var(--p-border);">
                ${activeDoc.metrics
                  .map(
                    ([k, v]) => `
                  <div style="padding:12px 14px; background:var(--p-canvas); border:1px solid var(--p-border); border-radius:var(--p-rad-sm);">
                    <div class="pv-micro">${k}</div>
                    <div class="pv-mono" style="font-size:16px; font-weight:600; margin-top:4px;">${v}</div>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (layout.id === "editorial-bento") {
      inner = `
        <div class="pv-topbar">
          <span class="pv-mono" style="font-size:11px; letter-spacing:0.12em;">MONOLITH JOURNAL</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="pv-pill">2026 WINTER ISSUE</span>
            <button class="pv-btn pv-btn-accent" type="button">새 아티클</button>
          </div>
        </div>
        <div class="pv-bento-wrap">
          <div class="pv-bento-grid" style="margin-top:0;">
            <div class="pv-card pv-col-7" style="display:flex; flex-direction:column; justify-content:space-between; min-height:230px;">
              <div>
                <div class="pv-micro">FOCAL FEATURE · 01</div>
                <h2 style="font-size:30px; margin-top:10px;">${typo.sampleTitle}</h2>
                <p style="color:var(--p-ink-2); font-size:13.5px; margin:12px 0 0; max-width:48ch;">
                  균등한 3단 카드 대신 7:5 비대칭 시선 위계로 가장 중요한 서사와 지표를 먼저 각인시킵니다.
                </p>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; padding-top:16px; border-top:1px solid var(--p-border);">
                <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">READ TIME · 06 MIN</span>
                <button class="pv-btn pv-btn-outline" type="button">전문 보기</button>
              </div>
            </div>

            <div class="pv-card pv-col-5" style="display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <div style="display:flex; justify-content:space-between;">
                  <span class="pv-micro">CURATION SCORE</span>
                  <span class="pv-mono" style="font-size:11px; color:var(--p-pos);">+18.4%</span>
                </div>
                <div class="pv-mono" style="font-size:34px; font-weight:500; margin:10px 0 4px;">94.8</div>
                <div style="font-size:12px; color:var(--p-ink-2);">최근 30일 독자 완독률 지수</div>
              </div>
              <svg viewBox="0 0 240 64" style="width:100%; height:64px; margin-top:14px;">
                <polyline fill="none" stroke="var(--p-accent)" stroke-width="1.8" points="4,52 40,46 78,49 116,30 156,34 196,18 236,10" />
                <circle cx="236" cy="10" r="3.5" fill="var(--p-accent)" />
              </svg>
            </div>

            <div class="pv-card pv-col-4">
              <div class="pv-micro">COLOR RATIO</div>
              <div style="display:flex; height:10px; border-radius:2px; overflow:hidden; margin:14px 0 12px; border:1px solid var(--p-border);">
                <span style="width:60%; background:var(--p-canvas);"></span>
                <span style="width:30%; background:var(--p-elevated);"></span>
                <span style="width:10%; background:var(--p-accent);"></span>
              </div>
              <div style="font-size:12.5px; color:var(--p-ink-2);">60% 캔버스 · 30% 서피스 · 10% 단일 포인트</div>
            </div>

            <div class="pv-card pv-col-8">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <span class="pv-micro">RECENT ARCHIVES</span>
                <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">03 ITEMS</span>
              </div>
              <div style="display:flex; flex-direction:column;">
                ${[
                  ["01", "헤어라인 그리드로 카드 그림자 대체하기", "12.31"],
                  ["02", "한글 본문 가독성을 높이는 어절 줄바꿈 원칙", "12.28"],
                  ["03", "다크 모드에서 순검정(#000)을 쓰지 않는 이유", "12.24"]
                ]
                  .map(
                    ([n, title, dt]) => `
                  <div style="display:flex; justify-content:space-between; padding:8px 0; border-top:1px solid var(--p-border); font-size:12.5px;">
                    <span><strong class="pv-mono" style="color:var(--p-ink-3); margin-right:10px;">${n}</strong>${title}</span>
                    <span class="pv-mono" style="color:var(--p-ink-3);">${dt}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (layout.id === "data-cockpit") {
      const seriesMap = {
        "1W": { total: "₩124,850,000", delta: "+2.4%", bars: [48, 54, 51, 63, 70, 68, 82] },
        "1M": { total: "₩128,420,000", delta: "+8.9%", bars: [34, 44, 41, 58, 65, 76, 92] },
        "1Y": { total: "₩142,900,000", delta: "+24.1%", bars: [26, 38, 49, 55, 71, 84, 96] }
      };
      const cur = seriesMap[state.pv.timeframe] || seriesMap["1M"];
      inner = `
        <div class="pv-topbar">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="pv-mono" style="font-weight:600; font-size:12px;">TREASURY COCKPIT</span>
            <span class="pv-pill is-accent">LIVE FEED</span>
          </div>
          <div style="display:flex; gap:4px; background:var(--p-subtle); padding:2px; border-radius:var(--p-rad-sm);">
            ${["1W", "1M", "1Y"]
              .map(
                (tf) => `
              <button data-pv-tf="${tf}" type="button" style="border:none; padding:4px 10px; border-radius:var(--p-rad-sm); font-family:var(--p-font-mono); font-size:11px; cursor:pointer; background:${
                  state.pv.timeframe === tf ? "var(--p-surface)" : "transparent"
                }; color:${state.pv.timeframe === tf ? "var(--p-ink-1)" : "var(--p-ink-3)"};">${tf}</button>
            `
              )
              .join("")}
          </div>
        </div>
        <div class="pv-kpi-strip">
          ${[
            ["총 운용 자산", cur.total, cur.delta, "var(--p-pos)"],
            ["월간 순현금흐름", "+₩6,420,000", "+4.1%", "var(--p-pos)"],
            ["평균 변동성", "6.82%", "-0.4%p", "var(--p-ink-2)"],
            ["현금 비중", "18.5%", "안정 범위", "var(--p-ink-3)"]
          ]
            .map(
              ([label, val, d, col]) => `
            <div class="pv-kpi-cell">
              <div class="pv-micro">${label}</div>
              <div class="pv-mono" style="font-size:18px; font-weight:600; margin-top:6px;">${val}</div>
              <div class="pv-mono" style="font-size:11px; margin-top:2px; color:${col};">${d}</div>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="pv-cockpit-body">
          <div style="padding:22px; border-right:1px solid var(--p-border);">
            <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:18px;">
              <div>
                <div class="pv-micro">PERFORMANCE CURVE · ${state.pv.timeframe}</div>
                <h3 style="font-size:17px; margin-top:4px;">포트폴리오 누적 수익 추이</h3>
              </div>
              <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">TABULAR-NUMS ENABLED</span>
            </div>
            <div style="display:flex; align-items:flex-end; gap:12px; height:210px; padding:18px; background:var(--p-surface); border:1px solid var(--p-border); border-radius:var(--p-rad-md);">
              ${cur.bars
                .map(
                  (h, i) => `
                <div style="flex:1; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:6px;">
                  <span class="pv-mono" style="font-size:10px; color:var(--p-ink-3);">${h}</span>
                  <div style="width:100%; height:${h}%; background:${i === cur.bars.length - 1 ? "var(--p-accent)" : "var(--p-elevated)"}; border-radius:var(--p-rad-sm) var(--p-rad-sm) 0 0; transition:height 200ms var(--ease);"></div>
                  <span class="pv-mono" style="font-size:10px; color:var(--p-ink-3);">0${i + 1}</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>

          <aside style="padding:20px; background:var(--p-surface);">
            <div class="pv-micro" style="margin-bottom:12px;">ASSET ALLOCATION</div>
            ${[
              ["글로벌 인덱스 ETF", "48.2%", "₩61.9M"],
              ["단기 국채 · 채권", "24.3%", "₩31.2M"],
              ["배당 성장주", "19.0%", "₩24.4M"],
              ["현금성 자산", "8.5%", "₩10.9M"]
            ]
              .map(
                ([name, pct, amt]) => `
              <div style="padding:11px 0; border-bottom:1px solid var(--p-border);">
                <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:500;">
                  <span>${name}</span>
                  <span class="pv-mono">${pct}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
                  <div style="flex:1; height:4px; background:var(--p-subtle); border-radius:2px; margin-right:10px; overflow:hidden;">
                    <div style="width:${pct}; height:100%; background:var(--p-accent);"></div>
                  </div>
                  <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">${amt}</span>
                </div>
              </div>
            `
              )
              .join("")}
          </aside>
        </div>
      `;
    } else if (layout.id === "zen-canvas") {
      inner = `
        <div class="pv-topbar" style="background:transparent;">
          <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">NOTE · 2026.12.31</span>
          <button class="pv-btn pv-btn-outline" data-pv-zen="toggle" type="button">
            ${state.pv.zenFocus ? "메타 정보 표시" : "집중 읽기 모드"}
          </button>
        </div>
        <div class="pv-zen-shell">
          ${state.pv.zenFocus ? "" : `<div class="pv-micro" style="margin-bottom:10px;">QUIET DRAFT · CHAPTER 04</div>`}
          <h1 style="font-size:32px; margin-bottom:20px;">좋은 인터페이스는 도구가 아니라 공간처럼 느껴진다</h1>
          <p style="font-size:15px; color:var(--p-ink-2); margin:0 0 18px;">
            불필요한 사이드바와 화려한 장식을 모두 덜어냈을 때 비로소 사용자는 화면이 아닌 자신의 생각에 몰입할 수 있습니다.
            한 줄의 길이를 68자 내외로 통제하고, 배경과 잉크 사이의 명도 대비를 눈이 피로하지 않은 수준으로 정밀하게 맞추는 것이 핵심입니다.
          </p>
          <p style="font-size:15px; color:var(--p-ink-2); margin:0 0 28px;">
            아카이브 서적 한 페이지를 넘기는 듯한 정갈한 비례. 이것이 일반적인 AI 템플릿과 숙련된 프로덕트 디자이너의 결과물을 가르는 가장 큰 차이입니다.
          </p>
          <div style="display:flex; justify-content:space-between; align-items:center; padding-top:18px; border-top:1px solid var(--p-border);">
            <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">218자 · 예상 읽기 1분</span>
            <button class="pv-btn pv-btn-accent" type="button">아카이브 저장</button>
          </div>
        </div>
      `;
    } else if (layout.id === "split-workbench") {
      const m = state.pv.monthlySave;
      const y = state.pv.years;
      const r = state.pv.rate;
      const months = y * 12;
      const mr = r / 100 / 12;
      const principal = m * months;
      const future = mr > 0 ? Math.round(m * ((Math.pow(1 + mr, months) - 1) / mr)) : principal;
      const gain = Math.max(0, future - principal);
      const principalPct = Math.round((principal / future) * 100);

      inner = `
        <div class="pv-topbar">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="pv-mono" style="font-size:11.5px; font-weight:600;">COMPOUND WORKBENCH</span>
            <span class="pv-pill">42 / 58 SPLIT</span>
          </div>
          <button class="pv-btn pv-btn-accent" type="button">시뮬레이션 리포트 저장</button>
        </div>
        <div class="pv-split-body">
          <div style="padding:24px; border-right:1px solid var(--p-border); display:flex; flex-direction:column; gap:20px;">
            <div>
              <div class="pv-micro">INPUT PARAMETERS</div>
              <h3 style="font-size:17px; margin-top:4px;">복리 적립 조건 설정</h3>
            </div>

            <label style="display:block;">
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:6px;">
                <span>월 적립 금액</span>
                <strong class="pv-mono">${m}만원</strong>
              </div>
              <input data-pv-range="monthlySave" type="range" min="20" max="500" step="10" value="${m}" style="width:100%; accent-color:var(--p-accent);" />
            </label>

            <label style="display:block;">
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:6px;">
                <span>운용 기간</span>
                <strong class="pv-mono">${y}년</strong>
              </div>
              <input data-pv-range="years" type="range" min="1" max="30" step="1" value="${y}" style="width:100%; accent-color:var(--p-accent);" />
            </label>

            <label style="display:block;">
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:6px;">
                <span>연 목표 수익률</span>
                <strong class="pv-mono">${r.toFixed(1)}%</strong>
              </div>
              <input data-pv-range="rate" type="range" min="1" max="15" step="0.5" value="${r}" style="width:100%; accent-color:var(--p-accent);" />
            </label>

            <div style="margin-top:auto; padding:12px; background:var(--p-subtle); border-radius:var(--p-rad-sm); font-size:11.5px; color:var(--p-ink-2);">
              슬라이더를 움직이면 우측 결과 패널이 즉시 갱신됩니다.
            </div>
          </div>

          <div style="padding:28px; background:var(--p-surface); display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="pv-micro">LIVE PROJECTION OUTPUT</div>
              <div class="pv-mono" style="font-size:38px; font-weight:600; letter-spacing:-0.03em; margin:10px 0 4px;">
                ${(future / 10000).toFixed(2)}억원
              </div>
              <div style="font-size:13px; color:var(--p-ink-2);">
                세전 최종 평가액 (<span class="pv-mono">${future.toLocaleString()}만원</span>)
              </div>

              <div style="margin:24px 0 12px;">
                <div style="display:flex; height:14px; border-radius:var(--p-rad-sm); overflow:hidden; border:1px solid var(--p-border);">
                  <div style="width:${principalPct}%; background:var(--p-elevated);"></div>
                  <div style="width:${100 - principalPct}%; background:var(--p-accent);"></div>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--p-ink-2); margin-top:8px;">
                  <span>납입 원금 ${principalPct}%</span>
                  <span style="color:var(--p-accent); font-weight:600;">복리 수익 ${100 - principalPct}%</span>
                </div>
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; padding-top:18px; border-top:1px solid var(--p-border);">
              <div style="padding:14px; background:var(--p-canvas); border:1px solid var(--p-border); border-radius:var(--p-rad-sm);">
                <div class="pv-micro">총 납입 원금</div>
                <div class="pv-mono" style="font-size:17px; font-weight:600; margin-top:4px;">${principal.toLocaleString()}만원</div>
              </div>
              <div style="padding:14px; background:var(--p-accent-subtle); border:1px solid var(--p-border); border-radius:var(--p-rad-sm);">
                <div class="pv-micro">순수 복리 수익</div>
                <div class="pv-mono" style="font-size:17px; font-weight:600; margin-top:4px; color:var(--p-accent);">+${gain.toLocaleString()}만원</div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      // index-inspector
      const items = [
        { code: "OBJ-01", name: "아노다이징 스위치 모듈", cat: "하드웨어", spec: "1px Bevel · Mono", desc: "물리적 촉감이 느껴지는 상단 하이라이트와 단단한 경계선을 갖춘 컨트롤 유닛입니다." },
        { code: "OBJ-02", name: "아카이브 세리프 헤드라인", cat: "타이포", spec: "-0.02em · Serif", desc: "지면의 권위와 여백의 품격을 동시에 전달하는 에디토리얼 디스플레이 서체 구성입니다." },
        { code: "OBJ-03", name: "헤어라인 데이터 테이블", cat: "데이터", spec: "Tabular · 44px Row", desc: "수치 정렬이 완벽하게 고정되어 대량 데이터 스캔 시 피로도를 줄이는 테이블 모듈입니다." },
        { code: "OBJ-04", name: "낙관 인주색 액션 포인트", cat: "컬러", spec: "≤10% Viewport", desc: "무채색 전시 공간 속에서 핵심 결정 버튼에만 시선을 모으는 단일 포인트 규칙입니다." }
      ];
      const activeItem = items[state.pv.selectedAsset] || items[0];
      inner = `
        <div class="pv-topbar">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="pv-mono" style="font-size:11.5px; font-weight:600;">ARCHIVE INDEX</span>
            <span class="pv-pill">04 OBJECTS</span>
          </div>
          <span class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">CLICK ITEM TO INSPECT</span>
        </div>
        <div class="pv-index-body">
          <div style="padding:20px;">
            <div class="pv-catalog-grid">
              ${items
                .map(
                  (it, i) => `
                <button data-pv-asset="${i}" type="button" class="pv-card" style="text-align:left; cursor:pointer; border-color:${
                    i === state.pv.selectedAsset ? "var(--p-accent)" : "var(--p-border)"
                  }; background:${i === state.pv.selectedAsset ? "var(--p-accent-subtle)" : "var(--p-surface)"};">
                  <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                    <span class="pv-mono" style="font-size:10.5px; color:var(--p-ink-3);">${it.code}</span>
                    <span class="pv-pill">${it.cat}</span>
                  </div>
                  <div style="font-size:14.5px; font-weight:600; color:var(--p-ink-1); margin-bottom:4px;">${it.name}</div>
                  <div class="pv-mono" style="font-size:11px; color:var(--p-ink-3);">${it.spec}</div>
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          <aside style="padding:22px; background:var(--p-surface); border-left:1px solid var(--p-border); display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="pv-micro">INSPECTOR · ${activeItem.code}</div>
              <h3 style="font-size:20px; margin:8px 0 10px;">${activeItem.name}</h3>
              <p style="font-size:13px; color:var(--p-ink-2); margin:0 0 18px;">${activeItem.desc}</p>
              <div style="padding:12px 0; border-top:1px solid var(--p-border); border-bottom:1px solid var(--p-border); display:flex; justify-content:space-between; font-size:12px;">
                <span style="color:var(--p-ink-3);">규격</span>
                <span class="pv-mono">${activeItem.spec}</span>
              </div>
            </div>
            <button class="pv-btn pv-btn-accent" style="width:100%; justify-content:center; margin-top:18px;" type="button">
              이 모듈 스펙 복사
            </button>
          </aside>
        </div>
      `;
    }

    return `<div class="pv-app" style="${styleVars}">${inner}</div>`;
  }

  function renderStudioPreview() {
    const frame = document.getElementById("livePreviewFrame");
    frame.className = `preview-frame is-${state.viewport}`;

    const pal = getPalette();
    const lay = getLayout();
    const typo = getTypo();

    if (state.compareMode === "slop") {
      frame.innerHTML = buildSlopHtml();
    } else {
      frame.innerHTML = buildAtelierPreviewHtml(pal, lay, typo);
    }

    if (state.fullShowcaseOpen) {
      renderFullShowcase();
    }

    document.getElementById("studioFooterMeta").innerHTML = `
      <span><strong>적용 조합:</strong> ${pal.nameKr} (${pal.tokens.bgCanvas} / ${pal.tokens.accent}) · ${lay.nameKr} · ${typo.nameKr}</span>
      <span class="mono-meta">피해야 할 안티패턴: ${escapeHtml(pal.avoid)}</span>
    `;
  }

  function renderStudio() {
    renderStudioRail();
    renderStudioPreview();
    syncHeaderCombo();
  }

  /* ------------------------------------------------------------------------
     VIEW 04: Dissection & 10-Point Craft Audit
     ------------------------------------------------------------------------ */
  function renderRubric() {
    document.getElementById("dissectionGrid").innerHTML = DATA.antiPatterns
      .map(
        (item, idx) => `
      <div class="dissection-row">
        <div class="dissection-cat">
          <span class="micro-label">0${idx + 1}</span>
          <strong>${item.category}</strong>
        </div>
        <div class="dissection-col is-bad">
          <span class="micro-label tag-bad">AI-SLOP (지양)</span>
          <h3>${item.aiClichéTitle}</h3>
          <p>${item.aiClichéDesc}</p>
        </div>
        <div class="dissection-col">
          <span class="micro-label tag-good">ATELIER CRAFT (표준)</span>
          <h3>${item.atelierTitle}</h3>
          <p>${item.atelierDesc}</p>
        </div>
      </div>
    `
      )
      .join("");

    renderAuditList();
  }

  function renderAuditList() {
    const listEl = document.getElementById("auditList");
    listEl.innerHTML = DATA.auditChecklist
      .map((item, idx) => {
        const checked = state.auditChecked.has(item.id);
        return `
          <label class="audit-item ${checked ? "is-checked" : ""}">
            <input type="checkbox" data-audit-id="${item.id}" ${checked ? "checked" : ""} />
            <div>
              <span class="audit-area">GATE ${String(idx + 1).padStart(2, "0")} · ${item.area}</span>
              <div class="audit-text">${item.text}</div>
            </div>
          </label>
        `;
      })
      .join("");

    const count = state.auditChecked.size;
    const total = DATA.auditChecklist.length;
    document.getElementById("auditScoreDisplay").textContent = `${count} / ${total}`;
    document.getElementById("auditProgressFill").style.width = `${(count / total) * 100}%`;
  }

  /* ------------------------------------------------------------------------
     Export Drawer
     ------------------------------------------------------------------------ */
  function getExportContent() {
    const p = getPalette();
    const l = getLayout();
    const ty = getTypo();
    if (state.exportTab === "css") return DATA.generateCssTokens(p, ty);
    if (state.exportTab === "html") return DATA.generateStarterHtml(p, l, ty);
    const goal = state.diagnosis.appGoal.trim() || "[여기에 만들 HTML 앱의 기능/주제를 입력하세요]";
    return DATA.generatePromptBrief(p, l, ty, goal);
  }

  function renderExportDrawer() {
    const p = getPalette();
    const l = getLayout();
    document.getElementById("drawerComboTitle").textContent = `${p.name} × ${l.nameKr}`;

    const helperMap = {
      prompt: "새 HTML 앱을 만들 때 이 지시서를 붙여넣거나 Antigravity에게 요청하면 선택한 컬러·구도·타이포와 탈-AI 규칙이 즉시 적용됩니다.",
      css: "프로젝트 CSS 최상단에 그대로 붙여넣어 60-30-10 컬러·헤어라인·한글 타이포 토큰을 일관되게 관리하세요.",
      html: "선택한 팔레트, 레이아웃 아키타입, 웹폰트 CDN이 모두 사전 구성된 단일 HTML 스타터 파일입니다."
    };
    document.getElementById("drawerHelperText").textContent = helperMap[state.exportTab];

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.exportTab === state.exportTab);
    });
    document.getElementById("exportCodeOutput").textContent = getExportContent();
  }

  function openExportDrawer(tab = "prompt") {
    state.exportTab = tab;
    renderExportDrawer();
    document.getElementById("exportDrawerBackdrop").classList.add("is-open");
    document.getElementById("exportDrawer").classList.add("is-open");
    document.getElementById("exportDrawer").setAttribute("aria-hidden", "false");
  }

  function closeExportDrawer() {
    document.getElementById("exportDrawerBackdrop").classList.remove("is-open");
    document.getElementById("exportDrawer").classList.remove("is-open");
    document.getElementById("exportDrawer").setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     Custom Style Creator Modal
     ------------------------------------------------------------------------ */
  function populateCustomFormSelects() {
    const lSel = document.getElementById("customLayoutSelect");
    const tSel = document.getElementById("customTypoSelect");
    if (lSel) lSel.innerHTML = DATA.layouts.map((l) => `<option value="${l.id}">${l.nameKr}</option>`).join("");
    if (tSel) tSel.innerHTML = DATA.typographies.map((t) => `<option value="${t.id}">${t.nameKr}</option>`).join("");
  }

  function updateCustomModalPreview() {
    const form = document.getElementById("customStyleForm");
    if (!form) return;
    const fd = new FormData(form);
    const bgCanvas = fd.get("bgCanvas") || "#F5F4F0";
    const bgSurface = fd.get("bgSurface") || "#FFFFFF";
    const inkPrimary = fd.get("inkPrimary") || "#161614";
    const inkSecondary = fd.get("inkSecondary") || "#57554E";
    const accent = fd.get("accent") || "#1E5B4C";
    const nameKr = fd.get("nameKr") || "새 스타일 미리보기";
    const ratio = DATA.calcContrastRatio(bgSurface, inkPrimary);
    const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "대비 부족";
    const accentInk = DATA.calcContrastRatio(accent, "#FFFFFF") >= 4.2 ? "#FFFFFF" : "#111110";

    form.querySelectorAll("[data-hex-for]").forEach((el) => {
      const val = fd.get(el.dataset.hexFor);
      if (val) el.textContent = String(val).toUpperCase();
    });

    const box = document.getElementById("customLivePreview");
    box.style.background = bgCanvas;
    box.innerHTML = `
      <div style="flex:1; background:${bgSurface}; padding:14px 16px; border-radius:6px; border:1px solid rgba(128,128,128,0.22);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong style="color:${inkPrimary}; font-size:15px;">${escapeHtml(nameKr)}</strong>
          <span style="font-family:var(--font-mono-host); font-size:11px; color:${ratio >= 4.5 ? inkSecondary : "#B91C1C"};">대비 ${ratio}:1 (${grade})</span>
        </div>
        <div style="font-size:12px; color:${inkSecondary}; margin-bottom:10px;">60-30-10 명도 위계와 단일 액센트 실시간 미리보기</div>
        <span style="display:inline-block; padding:4px 10px; border-radius:4px; font-size:11.5px; font-weight:600; background:${accent}; color:${accentInk};">핵심 버튼</span>
      </div>
    `;
  }

  function openStyleModal() {
    updateCustomModalPreview();
    document.getElementById("styleModalBackdrop").classList.add("is-open");
    document.getElementById("styleModal").classList.add("is-open");
    document.getElementById("styleModal").setAttribute("aria-hidden", "false");
  }

  function closeStyleModal() {
    document.getElementById("styleModalBackdrop").classList.remove("is-open");
    document.getElementById("styleModal").classList.remove("is-open");
    document.getElementById("styleModal").setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     Inline Memo Modal & In-App Fullscreen Showcase (100% Mobile Standalone)
     ------------------------------------------------------------------------ */
  function openMemoModal(styleId) {
    const target = DATA.getPalettes().find((p) => p.id === styleId);
    state.memoEditingId = styleId;
    document.getElementById("memoModalTitle").textContent = `${target ? target.nameKr : styleId} 메모`;
    document.getElementById("memoTextarea").value = target ? target.note || "" : "";
    document.getElementById("memoModalBackdrop").classList.add("is-open");
    document.getElementById("memoModal").classList.add("is-open");
    document.getElementById("memoModal").setAttribute("aria-hidden", "false");
    setTimeout(() => document.getElementById("memoTextarea").focus(), 40);
  }

  function closeMemoModal() {
    state.memoEditingId = null;
    document.getElementById("memoModalBackdrop").classList.remove("is-open");
    document.getElementById("memoModal").classList.remove("is-open");
    document.getElementById("memoModal").setAttribute("aria-hidden", "true");
  }

  function renderFullShowcase() {
    const p = getPalette();
    const l = getLayout();
    const ty = getTypo();
    const all = DATA.getPalettes();

    const fsStyleSel = document.getElementById("fsStyleSelect");
    const fsLayoutSel = document.getElementById("fsLayoutSelect");
    fsStyleSel.innerHTML = all.map((item, i) => `<option value="${item.id}" ${item.id === p.id ? "selected" : ""}>${String(i + 1).padStart(2, "0")}. ${escapeHtml(item.nameKr)}</option>`).join("");
    fsLayoutSel.innerHTML = DATA.layouts.map((lay) => `<option value="${lay.id}" ${lay.id === l.id ? "selected" : ""}>${escapeHtml(lay.nameKr)}</option>`).join("");

    const body = document.getElementById("fullShowcaseBody");
    body.style.background = p.tokens.bgCanvas;
    body.innerHTML = buildAtelierPreviewHtml(p, l, ty);
  }

  function openFullShowcase(pId, lId, tId) {
    if (pId) state.paletteId = pId;
    if (lId) state.layoutId = lId;
    if (tId) state.typoId = tId;
    state.fullShowcaseOpen = true;
    syncHeaderCombo();
    renderFullShowcase();
    const ov = document.getElementById("fullShowcaseOverlay");
    ov.classList.add("is-open");
    ov.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeFullShowcase() {
    state.fullShowcaseOpen = false;
    const ov = document.getElementById("fullShowcaseOverlay");
    ov.classList.remove("is-open");
    ov.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------------------
     Event Delegation
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Primary nav tabs
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // App goal input
    document.getElementById("appGoalInput").addEventListener("input", (e) => {
      state.diagnosis.appGoal = e.target.value;
    });

    // 4-axis diagnostic buttons
    document.querySelectorAll("[data-axis]").forEach((group) => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-value]");
        if (!btn) return;
        const axis = group.dataset.axis;
        state.diagnosis[axis] = btn.dataset.value;
        group.querySelectorAll("button").forEach((b) => b.classList.toggle("is-selected", b === btn));
        renderRecommender();
      });
    });

    // Gallery filter pills & search
    document.getElementById("galleryFilterPills").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      state.galleryFilter = btn.dataset.filter;
      document.querySelectorAll("#galleryFilterPills .filter-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderGallery();
    });

    document.getElementById("gallerySearchInput").addEventListener("input", (e) => {
      state.galleryQuery = e.target.value;
      renderGallery();
    });

    // Gallery Management: New Style Modal, Export JSON, Import JSON
    document.getElementById("openNewStyleBtn").addEventListener("click", openStyleModal);
    document.getElementById("closeStyleModalBtn").addEventListener("click", closeStyleModal);
    document.getElementById("cancelStyleModalBtn").addEventListener("click", closeStyleModal);
    document.getElementById("styleModalBackdrop").addEventListener("click", closeStyleModal);

    const customForm = document.getElementById("customStyleForm");
    customForm.addEventListener("input", updateCustomModalPreview);
    customForm.addEventListener("change", (e) => {
      if (e.target.name === "polarity") {
        const isDark = e.target.value === "dark";
        customForm.elements.bgCanvas.value = isDark ? "#0E1013" : "#F5F4F0";
        customForm.elements.bgSurface.value = isDark ? "#16191D" : "#FFFFFF";
        customForm.elements.bgElevated.value = isDark ? "#20242A" : "#EAE8E1";
        customForm.elements.inkPrimary.value = isDark ? "#F2F3F5" : "#161614";
        customForm.elements.inkSecondary.value = isDark ? "#9CA3AF" : "#57554E";
      }
      updateCustomModalPreview();
    });

    customForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(customForm);
      const saved = DATA.saveCustomStyle({
        name: fd.get("name"),
        nameKr: fd.get("nameKr"),
        category: fd.get("category"),
        inspiration: fd.get("inspiration"),
        tagline: fd.get("tagline"),
        polarity: fd.get("polarity"),
        recommendedLayout: fd.get("recommendedLayout"),
        recommendedTypo: fd.get("recommendedTypo"),
        bgCanvas: fd.get("bgCanvas"),
        bgSurface: fd.get("bgSurface"),
        bgElevated: fd.get("bgElevated"),
        inkPrimary: fd.get("inkPrimary"),
        inkSecondary: fd.get("inkSecondary"),
        accent: fd.get("accent"),
        radiusPreset: fd.get("radiusPreset"),
        note: fd.get("note"),
        favorite: true
      });
      state.paletteId = saved.id;
      customForm.reset();
      closeStyleModal();
      renderGallery();
      renderRecommender();
      renderStudio();
      syncHeaderCombo();
      showToast(`'${saved.nameKr}' 스타일이 갤러리에 등록되었습니다.`);
    });

    document.getElementById("exportCatalogJsonBtn").addEventListener("click", () => {
      const json = DATA.exportMergedCatalogJson();
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "styles.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("styles.json 다운로드 완료 — catalog/styles.json에 덮어쓰면 /디자인개편과 동기화됩니다.");
    });

    const importFileInput = document.getElementById("importCatalogFileInput");
    document.getElementById("importCatalogJsonBtn").addEventListener("click", () => importFileInput.click());
    importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const count = DATA.importCatalogJson(String(reader.result || ""));
          renderGallery();
          renderRecommender();
          renderStudio();
          syncHeaderCombo();
          showToast(`카탈로그 JSON에서 ${count}개 스타일 설정을 불러왔습니다.`);
        } catch (err) {
          showToast(`불러오기 실패: ${err.message}`);
        }
        importFileInput.value = "";
      };
      reader.readAsText(file, "utf-8");
    });

    document.getElementById("studioFullDemoBtn").addEventListener("click", () => {
      openFullShowcase(state.paletteId, state.layoutId, state.typoId);
    });

    // Fullscreen Showcase Overlay Controls
    document.getElementById("fsStyleSelect").addEventListener("change", (e) => {
      state.paletteId = e.target.value;
      const p = getPalette();
      state.layoutId = p.recommendedLayout;
      state.typoId = p.recommendedTypo;
      syncHeaderCombo();
      renderFullShowcase();
    });

    document.getElementById("fsLayoutSelect").addEventListener("change", (e) => {
      state.layoutId = e.target.value;
      syncHeaderCombo();
      renderFullShowcase();
    });

    document.getElementById("fsCopyPromptBtn").addEventListener("click", async () => {
      const text = DATA.generatePromptBrief(getPalette(), getLayout(), getTypo(), state.diagnosis.appGoal.trim() || undefined);
      try { await navigator.clipboard.writeText(text); } catch {
        const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      showToast(`${getPalette().nameKr} /디자인개편 프롬프트를 복사했습니다.`);
    });

    document.getElementById("fsCloseBtn").addEventListener("click", closeFullShowcase);

    // Inline Memo Modal Controls
    document.getElementById("closeMemoModalBtn").addEventListener("click", closeMemoModal);
    document.getElementById("cancelMemoBtn").addEventListener("click", closeMemoModal);
    document.getElementById("memoModalBackdrop").addEventListener("click", closeMemoModal);
    document.getElementById("memoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.memoEditingId) return;
      DATA.saveNote(state.memoEditingId, document.getElementById("memoTextarea").value);
      closeMemoModal();
      renderGallery();
      showToast("스타일 메모가 저장되었습니다.");
    });

    // Global delegated clicks (apply-studio, apply-export, studio pickers, preview interactions)
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-toggle-fav]");
      if (favBtn) {
        const isFav = DATA.toggleFavorite(favBtn.dataset.toggleFav);
        renderGallery();
        renderRecommender();
        showToast(isFav ? "즐겨찾기에 추가했습니다." : "즐겨찾기에서 해제했습니다.");
        return;
      }

      const noteBtn = e.target.closest("[data-edit-note]");
      if (noteBtn) {
        openMemoModal(noteBtn.dataset.editNote);
        return;
      }

      const delBtn = e.target.closest("[data-delete-custom]");
      if (delBtn) {
        const id = delBtn.dataset.deleteCustom;
        if (state.pendingDeleteId !== id) {
          state.pendingDeleteId = id;
          renderGallery();
          showToast("한 번 더 누르면 커스텀 스타일이 삭제됩니다.");
          return;
        }
        state.pendingDeleteId = null;
        DATA.deleteCustomStyle(id);
        if (state.paletteId === id) state.paletteId = DATA.getPalettes()[0].id;
        renderGallery();
        renderRecommender();
        renderStudio();
        syncHeaderCombo();
        showToast("커스텀 스타일을 삭제했습니다.");
        return;
      }

      const openFullBtn = e.target.closest("[data-open-full]");
      if (openFullBtn) {
        const [pId, lId, tId] = openFullBtn.dataset.openFull.split("|");
        openFullShowcase(pId, lId, tId);
        return;
      }

      const toStudio = e.target.closest("[data-apply-studio]");
      if (toStudio) {
        const [pId, lId, tId] = toStudio.dataset.applyStudio.split("|");
        state.paletteId = pId;
        state.layoutId = lId;
        state.typoId = tId;
        state.compareMode = "atelier";
        document.querySelectorAll(".compare-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.mode === "atelier"));
        switchView("studio");
        showToast(`${getPalette().nameKr} × ${getLayout().nameKr} 조합을 스튜디오에 불러왔습니다.`);
        return;
      }

      const toExport = e.target.closest("[data-apply-export]");
      if (toExport) {
        const [pId, lId, tId] = toExport.dataset.applyExport.split("|");
        state.paletteId = pId;
        state.layoutId = lId;
        state.typoId = tId;
        syncHeaderCombo();
        openExportDrawer("prompt");
        return;
      }

      const palBtn = e.target.closest("[data-studio-palette]");
      if (palBtn) {
        state.paletteId = palBtn.dataset.studioPalette;
        renderStudio();
        return;
      }

      const layBtn = e.target.closest("[data-studio-layout]");
      if (layBtn) {
        state.layoutId = layBtn.dataset.studioLayout;
        renderStudio();
        return;
      }

      const typBtn = e.target.closest("[data-studio-typo]");
      if (typBtn) {
        state.typoId = typBtn.dataset.studioTypo;
        renderStudio();
        return;
      }

      // Live Preview internal interactions
      const pvDoc = e.target.closest("[data-pv-doc]");
      if (pvDoc) {
        state.pv.selectedDoc = Number(pvDoc.dataset.pvDoc);
        renderStudioPreview();
        return;
      }

      const pvTf = e.target.closest("[data-pv-tf]");
      if (pvTf) {
        state.pv.timeframe = pvTf.dataset.pvTf;
        renderStudioPreview();
        return;
      }

      const pvZen = e.target.closest("[data-pv-zen]");
      if (pvZen) {
        state.pv.zenFocus = !state.pv.zenFocus;
        renderStudioPreview();
        return;
      }

      const pvAsset = e.target.closest("[data-pv-asset]");
      if (pvAsset) {
        state.pv.selectedAsset = Number(pvAsset.dataset.pvAsset);
        renderStudioPreview();
        return;
      }
    });

    // Live Preview range sliders (Split Workbench)
    document.addEventListener("input", (e) => {
      const range = e.target.closest("[data-pv-range]");
      if (!range) return;
      state.pv[range.dataset.pvRange] = Number(range.value);
      renderStudioPreview();
    });

    // Studio Compare & Viewport buttons
    document.querySelectorAll(".compare-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.compareMode = btn.dataset.mode;
        document.querySelectorAll(".compare-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderStudioPreview();
      });
    });

    document.querySelectorAll(".vp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewport = btn.dataset.vp;
        document.querySelectorAll(".vp-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderStudioPreview();
      });
    });

    // Audit checkboxes & controls
    document.getElementById("auditList").addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-audit-id]");
      if (!cb) return;
      if (cb.checked) state.auditChecked.add(cb.dataset.auditId);
      else state.auditChecked.delete(cb.dataset.auditId);
      renderAuditList();
    });

    document.getElementById("auditCheckAllBtn").addEventListener("click", () => {
      DATA.auditChecklist.forEach((c) => state.auditChecked.add(c.id));
      renderAuditList();
      showToast("10대 품질 검수 항목을 모두 완료했습니다.");
    });

    document.getElementById("auditResetBtn").addEventListener("click", () => {
      state.auditChecked.clear();
      renderAuditList();
    });

    // Export Drawer triggers
    document.getElementById("openExportBtn").addEventListener("click", () => openExportDrawer("prompt"));
    document.getElementById("studioExportBtn").addEventListener("click", () => openExportDrawer("prompt"));
    document.getElementById("closeDrawerBtn").addEventListener("click", closeExportDrawer);
    document.getElementById("exportDrawerBackdrop").addEventListener("click", closeExportDrawer);

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.exportTab = btn.dataset.exportTab;
        renderExportDrawer();
      });
    });

    document.getElementById("copyExportBtn").addEventListener("click", async () => {
      const text = getExportContent();
      try {
        await navigator.clipboard.writeText(text);
        showToast("클립보드에 복사되었습니다.");
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("클립보드에 복사되었습니다.");
      }
    });

    document.getElementById("downloadStarterBtn").addEventListener("click", () => {
      const p = getPalette();
      const l = getLayout();
      const ty = getTypo();
      const html = DATA.generateStarterHtml(p, l, ty);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `atelier-${p.id}-${l.id}.html`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`atelier-${p.id}-${l.id}.html 파일을 다운로드했습니다.`);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeExportDrawer();
        closeStyleModal();
        closeMemoModal();
        closeFullShowcase();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    populateCustomFormSelects();
    bindEvents();
    syncHeaderCombo();
    renderRecommender();
    renderGallery();
    renderStudio();
    renderRubric();
  }

  init();
})();
