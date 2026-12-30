/**
 * Atelier Design System Data Engine (v2.0)
 * Loads base styles from catalog/styles-bundle.js (generated from catalog/styles.json)
 * and merges user-managed favorites, memos, and custom styles from localStorage.
 */

window.ATELIER_DATA = (() => {
  const STORAGE_KEY_CUSTOM = "atelier_custom_styles_v2";
  const STORAGE_KEY_META = "atelier_style_meta_v2"; // { [id]: { favorite?: bool, note?: string } }

  const baseCatalog = (window.ATELIER_CATALOG && Array.isArray(window.ATELIER_CATALOG.styles))
    ? window.ATELIER_CATALOG.styles
    : [];

  const layouts = [
    {
      id: "master-detail",
      name: "Master-Detail Studio",
      nameKr: "마스터-디테일 스튜디오",
      density: "balanced",
      gridRatio: "220px | 290px | 1fr",
      bestFor: ["메모/지식관리", "업무/이슈 트래커", "고객관리(CRM)", "AI 워크스페이스"],
      summary: "좌측 슬림 내비게이션 + 중단 항목 리스트 + 우측 넓은 디테일 캔버스로 맥락 전환 없는 쾌속 탐색 구현",
      rules: [
        "좌측 내비게이션은 200~232px로 고정, 아이콘+짧은 라벨만 배치",
        "리스트 컬럼은 선택 상태(accent-subtle 배경 + 좌측 2px 인디케이터)를 명확히 구분",
        "디테일 영역은 상단 액션바와 본문 스크롤을 독립 분리"
      ]
    },
    {
      id: "editorial-bento",
      name: "Editorial Asymmetric Bento",
      nameKr: "에디토리얼 비대칭 벤토",
      density: "balanced",
      gridRatio: "12-col Asymmetric (7+5 / 4+8)",
      bestFor: ["브랜드/포트폴리오", "요약 대시보드", "개인 허브", "큐레이션 서비스"],
      summary: "똑같은 3단 균등 카드를 깨고 7:5 / 8:4 비대칭 시선 위계로 매거진 같은 조형 리듬 형성",
      rules: [
        "반드시 하나의 '히어로 포컬 모듈(7~8칸)'이 시선을 먼저 고정하도록 설계",
        "카드 간격(12~16px) 또는 1px 헤어라인 통합 그리드 중 하나만 일관 적용",
        "모든 카드에 억지 아이콘을 넣지 말고 타이포·수치·차트로 역할을 차별화"
      ]
    },
    {
      id: "data-cockpit",
      name: "Precision Data Cockpit",
      nameKr: "프리시전 데이터 콕핏",
      density: "cockpit",
      gridRatio: "48px Topbar + KPI Strip + 7:3 Split",
      bestFor: ["금융/투자 분석", "운영 모니터링", "매출/KPI 리포트", "ERP/어드민"],
      summary: "압축된 상단 커맨드바 + 수평 KPI 스트립 + 메인 시각화(70%) + 라이브 인스펙터(30%)의 전문가용 구조",
      rules: [
        "KPI 카드는 4개 이하로 제한하고 모든 숫자에 font-variant-numeric: tabular-nums 적용",
        "증감률·상태값은 저채도 시맨틱 톤과 미세 화살표로 표현",
        "필터/기간 선택기는 상단 커맨드바 우측에 세그먼트 컨트롤로 통합"
      ]
    },
    {
      id: "zen-canvas",
      name: "Focused Zen Canvas",
      nameKr: "포커스드 젠 캔버스",
      density: "zen",
      gridRatio: "Single Column (max 780px) + Minimal Header",
      bestFor: ["글쓰기/문서 편집", "독서/학습 앱", "습관/저널링", "단일 목적 도구"],
      summary: "사이드바를 완전히 걷어내고 720~820px 단일 집중 칼럼과 하단 플로팅 도구바로 인지 부하 최소화",
      rules: [
        "본문 가독 폭은 64~74ch(약 680~780px)로 엄격히 제한",
        "상단 헤더는 스크롤 시 방해되지 않도록 52px 이하 초슬림 유지",
        "보조 컨트롤은 hover 또는 하단 미니멀 도크에 숨겨 시야를 정돈"
      ]
    },
    {
      id: "split-workbench",
      name: "Command Split Workbench",
      nameKr: "커맨드 스플릿 워크벤치",
      density: "balanced",
      gridRatio: "42% Control Pane | 58% Live Output Pane",
      bestFor: ["생성기/빌더", "계산기/시뮬레이터", "변환 도구", "프롬프트/디자인 스튜디오"],
      summary: "좌측 입력·파라미터 제어 패널과 우측 실시간 결과 프리뷰를 42:58로 분할해 즉각적인 피드백 루프 제공",
      rules: [
        "좌측은 스크롤 가능한 구조화 컨트롤(슬라이더·세그먼트·토글), 우측은 고정 뷰포트 프리뷰",
        "중앙 1px 헤어라인 디바이더로 두 영역의 경계를 날렵하게 분리",
        "우측 상단에 복사/내보내기/리셋 액션을 일관되게 고정"
      ]
    },
    {
      id: "index-inspector",
      name: "Spatial Index & Inspector",
      nameKr: "스페이셜 인덱스 & 인스펙터",
      density: "balanced",
      gridRatio: "Filter Bar + Catalog Grid | 340px Inspector",
      bestFor: ["갤러리/아카이브", "상품/에셋 카탈로그", "디자인 시스템", "데이터베이스 브라우저"],
      summary: "상단 정교한 필터바 + 탐색 그리드/테이블 + 우측 고정 인스펙터 패널로 대규모 항목을 우아하게 브라우징",
      rules: [
        "필터 칩은 1줄 가로 정렬 + 검색 인풋은 좌측 또는 우측 고정",
        "그리드 카드는 시각 프리뷰 + 제목 + 메타 2개 이하로 절제",
        "세부 정보와 액션은 모달 남발 대신 우측 320~360px 인스펙터에서 즉시 확인"
      ]
    }
  ];

  const typographies = [
    {
      id: "swiss-grotesk",
      name: "Swiss Neo-Grotesque",
      nameKr: "스위스 네오 그로테스크",
      displayFont: "'Pretendard Variable', 'Pretendard', 'Inter', sans-serif",
      bodyFont: "'Pretendard Variable', 'Pretendard', 'Inter', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      displayWeight: "600",
      displayTracking: "-0.03em",
      bodyLineHeight: "1.62",
      sampleTitle: "절제된 비례가 만드는 압도적 명확함",
      sampleSub: "PRECISION INTERFACE · 01",
      bestFor: "SaaS, 생산성 앱, 대시보드, 범용 유틸리티",
      cdnLinks: [
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
        "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
      ]
    },
    {
      id: "editorial-contrast",
      name: "Editorial Contrast",
      nameKr: "에디토리얼 세리프 대비",
      displayFont: "'Instrument Serif', 'Noto Serif KR', Georgia, serif",
      bodyFont: "'Pretendard Variable', 'Pretendard', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      displayWeight: "400",
      displayTracking: "-0.02em",
      bodyLineHeight: "1.7",
      sampleTitle: "사유의 여백을 설계하는 디지털 지면",
      sampleSub: "ARCHIVAL EDITION · VOL. IV",
      bestFor: "에디토리얼, 글쓰기, 브랜드 쇼케이스, 큐레이션",
      cdnLinks: [
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
        "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Noto+Serif+KR:wght@400;600&family=JetBrains+Mono:wght@400;500&display=swap"
      ]
    },
    {
      id: "technical-mono",
      name: "Technical Instrument",
      nameKr: "테크니컬 인스트루먼트",
      displayFont: "'Space Grotesk', 'IBM Plex Sans KR', sans-serif",
      bodyFont: "'IBM Plex Sans KR', 'Pretendard', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      displayWeight: "600",
      displayTracking: "-0.03em",
      bodyLineHeight: "1.58",
      sampleTitle: "정밀 계기판처럼 반응하는 워크벤치",
      sampleSub: "SYS.MODULE // 240.80 HZ",
      bestFor: "개발자 도구, 하드웨어 감성 유틸리티, AI 워크스페이스",
      cdnLinks: [
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap"
      ]
    },
    {
      id: "warm-humanist",
      name: "Warm Humanist",
      nameKr: "웜 휴머니스트 바탕",
      displayFont: "'Fraunces', 'Gowun Batang', serif",
      bodyFont: "'Pretendard Variable', 'Pretendard', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      displayWeight: "500",
      displayTracking: "-0.02em",
      bodyLineHeight: "1.72",
      sampleTitle: "오래 머물수록 편안한 기록의 온도",
      sampleSub: "QUIET JOURNAL · CHAPTER 03",
      bestFor: "저널링, 웰니스, 학습/독서, 개인 생활 도구",
      cdnLinks: [
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
        "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Gowun+Batang:wght@400;700&family=JetBrains+Mono:wght@400&display=swap"
      ]
    },
    {
      id: "gallery-modern",
      name: "Gallery Contemporary",
      nameKr: "갤러리 컨템포러리",
      displayFont: "'Plus Jakarta Sans', 'Pretendard Variable', sans-serif",
      bodyFont: "'Pretendard Variable', 'Pretendard', sans-serif",
      monoFont: "'DM Mono', 'JetBrains Mono', monospace",
      displayWeight: "600",
      displayTracking: "-0.035em",
      bodyLineHeight: "1.64",
      sampleTitle: "전시 도록처럼 정제된 시각적 호흡",
      sampleSub: "EXHIBITION INDEX · SEOUL",
      bestFor: "한국형 미니멀 앱, 갤러리, 커머스, 디자인 툴",
      cdnLinks: [
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
        "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
      ]
    },
    {
      id: "monograph-serif",
      name: "Monograph Classic",
      nameKr: "모노그래프 클래식",
      displayFont: "'Cormorant Garamond', 'Noto Serif KR', serif",
      bodyFont: "'IBM Plex Sans KR', 'Pretendard', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      displayWeight: "500",
      displayTracking: "-0.015em",
      bodyLineHeight: "1.68",
      sampleTitle: "시간이 지나도 낡지 않는 건축적 품격",
      sampleSub: "PRIVATE COLLECTION · NO. 08",
      bestFor: "럭셔리/자산관리, 포트폴리오, 아카이브, 다크 에디토리얼",
      cdnLinks: [
        "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Sans+KR:wght@400;500&family=JetBrains+Mono:wght@400&family=Noto+Serif+KR:wght@400;600&display=swap"
      ]
    }
  ];

  const antiPatterns = [
    {
      id: "color",
      category: "컬러 & 액센트",
      aiClichéTitle: "보라-파랑 그라데이션 + 무지개 배지",
      aiClichéDesc: "Tailwind indigo-600→purple-500 그라데이션 배경, 모든 버튼과 차트에 고채도 원색을 남발해 전형적인 'AI 생성 템플릿' 인상을 줍니다.",
      atelierTitle: "60-30-10 무채색 계층 + 단일 절제 액센트",
      atelierDesc: "캔버스(60%)·서피스(30%)를 미네랄 오프화이트나 딥 그라파이트로 통제하고, 단 하나의 저채도 액센트(10% 이하)만 핵심 실행과 활성 상태에 집중합니다."
    },
    {
      id: "surface",
      category: "표면 & 깊이감",
      aiClichéTitle: "두꺼운 블러 그림자 + 과도한 둥근 카드",
      aiClichéDesc: "box-shadow: 0 20px 40px rgba(0,0,0,0.12)와 rounded-2xl 카드를 모든 요소에 반복해 흐릿하고 장난감 같은 UI가 됩니다.",
      atelierTitle: "1px 헤어라인 보더 + 미세 톤 계단",
      atelierDesc: "라이트 모드에서는 rgba(0,0,0,0.09) 헤어라인과 미세 명도 차이로, 다크 모드에서는 상단 inset 1px 광택 하이라이트로 건축적 선명도를 만듭니다."
    },
    {
      id: "layout",
      category: "구도 & 레이아웃",
      aiClichéTitle: "중앙 정렬 히어로 + 균등 3단 아이콘 카드",
      aiClichéDesc: "어떤 앱을 만들어도 중앙 제목 + 설명 + 버튼 2개 + 똑같은 크기의 3단 박스 구조를 복붙하여 목적성과 전문성이 사라집니다.",
      atelierTitle: "도메인 맞춤형 6대 건축 아키타입",
      atelierDesc: "업무 도구는 마스터-디테일, 분석은 7:3 콕핏, 생성기는 42:58 스플릿 워크벤치, 읽기는 780px 젠 캔버스 등 앱의 본질에 맞는 비대칭 시선 위계를 채택합니다."
    },
    {
      id: "typography",
      category: "타이포그래피",
      aiClichéTitle: "평탄한 크기 비율 + 흔들리는 숫자/한글 줄바꿈",
      aiClichéDesc: "기본 폰트, 밋밋한 제목/본문 대비, 한글 단어가 글자 단위로 찢어지는 줄바꿈, 숫자가 들쑥날쑥한 테이블이 아마추어 느낌을 냅니다.",
      atelierTitle: "광학 자간 + keep-all + tabular-nums",
      atelierDesc: "제목 자간(-0.03em), 대문자 마이크로 라벨(+0.08em), 한글 word-break: keep-all, 숫자 tabular-nums, 세리프+산세리프+모노 3단 페어링으로 잡지급 완성도를 냅니다."
    },
    {
      id: "micro-ui",
      category: "아이콘 & 인터랙션",
      aiClichéTitle: "이모지 UI 아이콘 + scale(1.05) 튕기는 호버",
      aiClichéDesc: "버튼이나 메뉴에 🚀✨🔥 이모지를 넣고 호버 시 카드가 붕 뜨고 확대되며 펄스 애니메이션이 사방에서 깜빡입니다.",
      atelierTitle: "1.5px 스트로크 SVG + 정밀 감속 모션",
      atelierDesc: "일관된 1.5px 선 굵기의 모노크롬 SVG 아이콘, cubic-bezier(0.2, 0, 0, 1) 160ms 상태 전이, 명확한 focus-visible 링으로 고급 제품 감각을 완성합니다."
    }
  ];

  const auditChecklist = [
    { id: "c1", area: "컬러 절제", text: "보라/파랑 AI 그라데이션과 순백(#FFF)/순검정(#000) 남용을 배제하고 60-30-10 톤 위계를 지켰는가?" },
    { id: "c2", area: "단일 액센트", text: "브랜드 포인트 컬러가 전체 화면 면적의 10% 이하로 핵심 CTA·활성 인디케이터에만 절제되었는가?" },
    { id: "c3", area: "대비 검증", text: "본문 텍스트 대비 4.5:1 이상, UI 컴포넌트 및 보조 텍스트 3:1 이상(WCAG AA+)을 충족하는가?" },
    { id: "c4", area: "표면 질감", text: "흐릿한 대형 드롭 섀도우 대신 1px 헤어라인 보더와 2~3단계 표면 명도 계단으로 계층을 분리했는가?" },
    { id: "c5", area: "구도 적합성", text: "뻔한 3단 카드 대신 앱 목적에 맞는 아키타입(마스터-디테일, 콕핏, 스플릿, 젠 캔버스 등)을 적용했는가?" },
    { id: "c6", area: "한글 타이포", text: "word-break: keep-all, 본문 line-height 1.6~1.7, 제목 음수 자간(-0.025~-0.035em)을 적용했는가?" },
    { id: "c7", area: "수치 정렬", text: "모든 KPI·가격·시간·테이블 숫자에 font-variant-numeric: tabular-nums와 모노스페이스 정렬을 적용했는가?" },
    { id: "c8", area: "아이콘 품질", text: "이모지 UI 아이콘을 제거하고 1.5px 일관된 스트로크 SVG 아이콘만 사용했는가?" },
    { id: "c9", area: "실제 상태", text: "hover, active, selected, focus-visible 및 빈 상태(empty state)가 모두 정밀하게 설계되었는가?" },
    { id: "c10", area: "반응형 무결성", text: "데스크톱(1280px+), 태블릿(768px), 모바일(390px)에서 넘침·찌그러짐 없이 자연스럽게 재배치되는가?" }
  ];

  /* ------------------------------------------------------------------------
     LocalStorage Persistence for Personal Gallery Management
     ------------------------------------------------------------------------ */
  function safeReadJson(key, fallback) {
    try {
      const raw = window.localStorage && window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJson(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota/private-mode errors
    }
  }

  function getMergedPalettes() {
    const customList = safeReadJson(STORAGE_KEY_CUSTOM, []);
    const metaMap = safeReadJson(STORAGE_KEY_META, {});

    const combined = [
      ...baseCatalog.map((s) => ({ ...s, tokens: { ...s.tokens }, custom: false })),
      ...customList.map((s) => ({ ...s, tokens: { ...s.tokens }, custom: true }))
    ];

    return combined.map((s) => {
      const ov = metaMap[s.id];
      if (!ov) return s;
      return {
        ...s,
        favorite: typeof ov.favorite === "boolean" ? ov.favorite : Boolean(s.favorite),
        note: typeof ov.note === "string" ? ov.note : (s.note || "")
      };
    });
  }

  function toggleFavorite(styleId) {
    const meta = safeReadJson(STORAGE_KEY_META, {});
    const current = getMergedPalettes().find((s) => s.id === styleId);
    const nextFav = !(current && current.favorite);
    meta[styleId] = { ...(meta[styleId] || {}), favorite: nextFav };
    safeWriteJson(STORAGE_KEY_META, meta);
    return nextFav;
  }

  function saveNote(styleId, noteText) {
    const meta = safeReadJson(STORAGE_KEY_META, {});
    meta[styleId] = { ...(meta[styleId] || {}), note: String(noteText || "").trim() };
    safeWriteJson(STORAGE_KEY_META, meta);
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").replace("#", "").trim();
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 20, g: 20, b: 20 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgbaFromHex(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const toLin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  function calcContrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
  }

  function saveCustomStyle(input) {
    const list = safeReadJson(STORAGE_KEY_CUSTOM, []);
    const isDark = input.polarity === "dark";
    const radiusMap = {
      sharp: ["2px", "4px", "6px"],
      balanced: ["4px", "8px", "12px"],
      soft: ["6px", "10px", "16px"]
    };
    const [rSm, rMd, rLg] = radiusMap[input.radiusPreset || "balanced"] || radiusMap.balanced;
    const accentInk = calcContrastRatio(input.accent, "#FFFFFF") >= 4.2 ? "#FFFFFF" : "#111110";

    const id =
      input.id ||
      `custom-${(input.name || "style")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "theme"}-${Date.now().toString(36).slice(-4)}`;

    const built = {
      id,
      name: input.name.trim(),
      nameKr: input.nameKr.trim() || input.name.trim(),
      tagline: input.tagline.trim() || "사용자 정의 아틀리에 커스텀 스타일",
      polarity: isDark ? "dark" : "light",
      category: input.category || "커스텀",
      moods: input.moods && input.moods.length ? input.moods : [isDark ? "dark" : "minimal", "crisp"],
      domains: input.domains && input.domains.length ? input.domains : ["productivity", "utility"],
      densities: ["balanced", isDark ? "cockpit" : "zen"],
      inspiration: input.inspiration.trim() || "Custom Atelier Collection",
      recommendedLayout: input.recommendedLayout || "master-detail",
      recommendedTypo: input.recommendedTypo || "swiss-grotesk",
      demoScenario: input.demoScenario || "커스텀 스타일 라이브 데모",
      favorite: Boolean(input.favorite),
      note: input.note ? input.note.trim() : "",
      custom: true,
      tokens: {
        bgCanvas: input.bgCanvas,
        bgSurface: input.bgSurface,
        bgElevated: input.bgElevated,
        bgSubtle: input.bgElevated,
        inkPrimary: input.inkPrimary,
        inkSecondary: input.inkSecondary,
        inkMuted: rgbaFromHex(input.inkPrimary, 0.52),
        borderHairline: isDark ? "rgba(255, 255, 255, 0.09)" : rgbaFromHex(input.inkPrimary, 0.10),
        borderStrong: isDark ? "rgba(255, 255, 255, 0.20)" : rgbaFromHex(input.inkPrimary, 0.22),
        accent: input.accent,
        accentInk,
        accentSubtle: rgbaFromHex(input.accent, isDark ? 0.14 : 0.09),
        statusPositive: isDark ? "#4ADE80" : "#1E6F50",
        statusWarn: isDark ? "#FBBF24" : "#B45309",
        statusDanger: isDark ? "#F87171" : "#B91C1C",
        radiusSm: rSm,
        radiusMd: rMd,
        radiusLg: rLg,
        shadowCard: isDark
          ? "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 1px 3px rgba(0, 0, 0, 0.4)"
          : "0 1px 2px rgba(17, 17, 16, 0.04)",
        shadowFloat: isDark
          ? "0 18px 40px rgba(0, 0, 0, 0.55)"
          : "0 12px 28px -10px rgba(17, 17, 16, 0.12)"
      },
      traits: [
        `캔버스(${input.bgCanvas}) · 서피스(${input.bgSurface}) · 포인트(${input.accent}) 커스텀 설계`,
        `본문 명도 대비 ${calcContrastRatio(input.bgSurface, input.inkPrimary)}:1 검증`,
        input.note ? `사용자 메모: ${input.note.trim()}` : "갤러리에서 직접 등록·관리되는 전용 스타일"
      ],
      avoid: "보라-파랑 그라데이션, 이모지 UI 아이콘, 과도한 드롭 섀도우"
    };

    const existingIdx = list.findIndex((s) => s.id === id);
    if (existingIdx >= 0) list[existingIdx] = built;
    else list.unshift(built);

    safeWriteJson(STORAGE_KEY_CUSTOM, list);
    return built;
  }

  function deleteCustomStyle(styleId) {
    const list = safeReadJson(STORAGE_KEY_CUSTOM, []).filter((s) => s.id !== styleId);
    safeWriteJson(STORAGE_KEY_CUSTOM, list);
  }

  function exportMergedCatalogJson() {
    const payload = {
      schemaVersion: "2.0",
      updatedAt: new Date().toISOString().slice(0, 10),
      description: "ATELIER 단일 원본(Single Source of Truth) 디자인 스타일 카탈로그. /디자인개편 스킬과 양식 갤러리가 이 파일을 공통으로 참조합니다.",
      styles: getMergedPalettes()
    };
    return JSON.stringify(payload, null, 2);
  }

  function importCatalogJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const arr = Array.isArray(parsed) ? parsed : parsed.styles;
    if (!Array.isArray(arr)) throw new Error("유효한 styles 배열이 포함된 JSON이 아닙니다.");

    const baseIds = new Set(baseCatalog.map((s) => s.id));
    const customList = [];
    const meta = safeReadJson(STORAGE_KEY_META, {});

    arr.forEach((s) => {
      if (!s || !s.id || !s.tokens) return;
      meta[s.id] = { favorite: Boolean(s.favorite), note: s.note || "" };
      if (!baseIds.has(s.id)) {
        customList.push({ ...s, custom: true });
      }
    });

    safeWriteJson(STORAGE_KEY_CUSTOM, customList);
    safeWriteJson(STORAGE_KEY_META, meta);
    return arr.length;
  }

  /* ------------------------------------------------------------------------
     Recommender Engine (Includes Custom & Favorited Styles)
     ------------------------------------------------------------------------ */
  function recommend({ domain, density, mood, interaction }) {
    const allPalettes = getMergedPalettes();
    const scored = allPalettes.map((p) => {
      let score = 50;
      const reasons = [];

      if (p.domains && p.domains.includes(domain)) {
        score += 24;
        reasons.push("도메인 성격과 높은 정합성");
      }
      if (p.densities && p.densities.includes(density)) {
        score += 16;
        reasons.push(
          density === "cockpit"
            ? "고밀도 정보에서도 명도 계층이 무너지지 않음"
            : density === "zen"
            ? "장시간 몰입에 최적화된 눈의 피로도 제어"
            : "균형 잡힌 여백과 구조적 가독성"
        );
      }
      if (p.moods && p.moods.includes(mood)) {
        score += 18;
        reasons.push("요청한 브랜드 무드와 표면 질감 일치");
      }
      if (p.favorite) {
        score += 4;
        reasons.push("사용자 즐겨찾기 스타일 가중치 반영");
      }
      if (mood === "dark" && p.polarity === "dark") score += 10;
      if (mood === "tactile" && (p.id === "braun-tactile" || p.id === "carbon-audio")) score += 12;

      let layoutId = p.recommendedLayout;
      if (interaction === "create") layoutId = "split-workbench";
      else if (interaction === "monitor") layoutId = "data-cockpit";
      else if (interaction === "read") layoutId = density === "zen" ? "zen-canvas" : "master-detail";
      else if (interaction === "browse") layoutId = "index-inspector";
      else if (interaction === "overview") layoutId = "editorial-bento";

      const layout = layouts.find((l) => l.id === layoutId) || layouts[0];
      const typo = typographies.find((t) => t.id === p.recommendedTypo) || typographies[0];
      const normalized = Math.min(99, Math.max(74, Math.round(score * 0.87)));

      return {
        palette: p,
        layout,
        typo,
        score: normalized,
        reasons: reasons.length ? reasons : ["균형 잡힌 범용 프로덕트 미학"]
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  /* ------------------------------------------------------------------------
     Code & Prompt Generators
     ------------------------------------------------------------------------ */
  function generateCssTokens(palette, typo) {
    const t = palette.tokens;
    return `/* ==========================================================================
   Atelier Design Tokens — ${palette.name} × ${typo.name}
   Generated by ATELIER Gallery (/디자인개편 Single Source of Truth)
   ========================================================================== */
:root {
  /* 60-30-10 Surface & Canvas Hierarchy */
  --bg-canvas: ${t.bgCanvas};
  --bg-surface: ${t.bgSurface};
  --bg-elevated: ${t.bgElevated};
  --bg-subtle: ${t.bgSubtle};

  /* Ink & Contrast Hierarchy (WCAG AA+) */
  --ink-primary: ${t.inkPrimary};
  --ink-secondary: ${t.inkSecondary};
  --ink-muted: ${t.inkMuted};

  /* Architectural Hairlines */
  --border-hairline: ${t.borderHairline};
  --border-strong: ${t.borderStrong};

  /* Single Restrained Accent (<= 10% Viewport Budget) */
  --accent: ${t.accent};
  --accent-ink: ${t.accentInk};
  --accent-subtle: ${t.accentSubtle};

  /* Low-Chroma Semantic Status */
  --status-positive: ${t.statusPositive};
  --status-warn: ${t.statusWarn};
  --status-danger: ${t.statusDanger};

  /* Materiality & Geometry */
  --radius-sm: ${t.radiusSm};
  --radius-md: ${t.radiusMd};
  --radius-lg: ${t.radiusLg};
  --shadow-card: ${t.shadowCard};
  --shadow-float: ${t.shadowFloat};

  /* Korean + Latin + Mono Typography */
  --font-display: ${typo.displayFont};
  --font-sans: ${typo.bodyFont};
  --font-mono: ${typo.monoFont};
  --display-weight: ${typo.displayWeight};
  --display-tracking: ${typo.displayTracking};
  --body-leading: ${typo.bodyLineHeight};

  /* Precision Motion */
  --ease-atelier: cubic-bezier(0.2, 0, 0, 1);
  --dur-fast: 140ms;
  --dur-base: 220ms;
}

*, *::before, *::after { box-sizing: border-box; }

html, body {
  margin: 0;
  background-color: var(--bg-canvas);
  color: var(--ink-primary);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: var(--body-leading);
  word-break: keep-all;
  overflow-wrap: break-word;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, .font-display {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  letter-spacing: var(--display-tracking);
  line-height: 1.18;
  margin: 0;
}

.num, .kpi-value, table td[data-numeric], code {
  font-variant-numeric: tabular-nums;
}

.micro-label {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
}`;
  }

  function generatePromptBrief(palette, layout, typo, appGoal = "[여기에 만들 HTML 앱의 기능/주제를 입력하세요]") {
    const t = palette.tokens;
    const noteLine = palette.note ? `\n- **사용자 스타일 메모**: ${palette.note}` : "";
    return `/디자인개편 다음 **Atelier 고급 HTML 디자인 명세(Design Spec)**를 엄격히 준수하여 HTML 앱을 제작해줘.

### 0. 앱 목표
${appGoal}

### 1. 선택된 디자인 시스템 조합
- **컬러 & 물성 프리셋**: ${palette.name} (${palette.nameKr}) — ${palette.tagline}
- **건축 레이아웃 아키타입**: ${layout.name} (${layout.nameKr}) — \`${layout.gridRatio}\`
- **타이포그래피 시스템**: ${typo.name} (${typo.nameKr})${noteLine}

### 2. 필수 디자인 토큰 (임의 변경 금지)
- Canvas: \`${t.bgCanvas}\` | Surface: \`${t.bgSurface}\` | Elevated: \`${t.bgElevated}\`
- Ink Primary: \`${t.inkPrimary}\` | Secondary: \`${t.inkSecondary}\` | Muted: \`${t.inkMuted}\`
- Hairline Border: \`${t.borderHairline}\` | Strong Border: \`${t.borderStrong}\`
- Single Accent: \`${t.accent}\` (화면 면적 10% 이하로 CTA·활성 상태에만 절제 사용)
- Corner Radius: \`${t.radiusSm} / ${t.radiusMd} / ${t.radiusLg}\` | Elevation: \`${t.shadowCard}\`

### 3. 타이포그래피 & 한글 조판 규칙
- Display: \`${typo.displayFont}\` (weight: ${typo.displayWeight}, tracking: ${typo.displayTracking})
- Body: \`${typo.bodyFont}\` (line-height: ${typo.bodyLineHeight}, \`word-break: keep-all\`)
- Mono / Data: \`${typo.monoFont}\` (\`font-variant-numeric: tabular-nums\` 필수)

### 4. 레이아웃 설계 규칙 (${layout.nameKr})
${layout.rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}

### 5. 탈-AI(Anti-AI-Slop) 절대 금지 규칙
- 금지: 보라-파랑 그라데이션, 네온 발광 그림자, 뻔한 중앙 3단 아이콘 카드, 이모지 UI 아이콘(🚀✨), 튕기는 scale 호버, 순검정(#000)/과채도 원색 남발.
- 필수: 1.5px 일관된 스트로크 인라인 SVG 아이콘, 1px 헤어라인 기반 위계, \`cubic-bezier(0.2, 0, 0, 1)\` 정밀 상태 전이, 완벽한 반응형과 실제 동작하는 인터랙션.`;
  }

  function generateStarterHtml(palette, layout, typo) {
    const cdnTags = typo.cdnLinks
      .map((href) => `  <link rel="stylesheet" href="${href}" />`)
      .join("\n");
    const cssTokens = generateCssTokens(palette, typo);

    const layoutCssMap = {
      "master-detail": `.app-shell { display: grid; grid-template-columns: 220px 300px 1fr; min-height: 100vh; }
    .pane { border-right: 1px solid var(--border-hairline); padding: 24px; }
    .pane:last-child { border-right: none; background: var(--bg-surface); }
    @media (max-width: 960px) { .app-shell { grid-template-columns: 1fr; } .pane { border-right: none; border-bottom: 1px solid var(--border-hairline); } }`,
      "editorial-bento": `.app-shell { max-width: 1240px; margin: 0 auto; padding: 40px 28px; }
    .bento-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; margin-top: 28px; }
    .col-7 { grid-column: span 7; } .col-5 { grid-column: span 5; } .col-4 { grid-column: span 4; } .col-8 { grid-column: span 8; }
    @media (max-width: 900px) { .bento-grid > * { grid-column: span 12 !important; } }`,
      "data-cockpit": `.app-shell { display: grid; grid-template-rows: 52px auto 1fr; min-height: 100vh; }
    .topbar { display: flex; align-items: center; justify-content: space-between; padding: 0 24px; border-bottom: 1px solid var(--border-hairline); background: var(--bg-surface); }
    .kpi-strip { display: grid; grid-template-columns: repeat(4, 1fr); border-bottom: 1px solid var(--border-hairline); }
    .kpi-cell { padding: 18px 24px; border-right: 1px solid var(--border-hairline); background: var(--bg-surface); }
    .cockpit-body { display: grid; grid-template-columns: 1fr 340px; }
    @media (max-width: 960px) { .kpi-strip { grid-template-columns: repeat(2, 1fr); } .cockpit-body { grid-template-columns: 1fr; } }`,
      "zen-canvas": `.app-shell { max-width: 780px; margin: 0 auto; padding: 56px 24px 96px; }
    .zen-header { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 20px; border-bottom: 1px solid var(--border-hairline); margin-bottom: 40px; }`,
      "split-workbench": `.app-shell { display: grid; grid-template-rows: 52px 1fr; height: 100vh; }
    .topbar { display: flex; align-items: center; justify-content: space-between; padding: 0 20px; border-bottom: 1px solid var(--border-hairline); background: var(--bg-surface); }
    .workbench { display: grid; grid-template-columns: 42% 58%; min-height: 0; }
    .controls { padding: 24px; border-right: 1px solid var(--border-hairline); overflow-y: auto; }
    .preview { padding: 28px; background: var(--bg-surface); overflow-y: auto; }
    @media (max-width: 900px) { .app-shell { height: auto; } .workbench { grid-template-columns: 1fr; } }`,
      "index-inspector": `.app-shell { display: grid; grid-template-columns: 1fr 340px; min-height: 100vh; }
    .catalog { padding: 28px; }
    .inspector { border-left: 1px solid var(--border-hairline); background: var(--bg-surface); padding: 28px; }
    @media (max-width: 960px) { .app-shell { grid-template-columns: 1fr; } .inspector { border-left: none; border-top: 1px solid var(--border-hairline); } }`
    };

    return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Untitled App — ${palette.name}</title>
${cdnTags}
  <style>
${cssTokens}

    /* Layout Blueprint: ${layout.name} */
    ${layoutCssMap[layout.id] || ""}

    .surface-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-card);
      padding: 24px;
    }

    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 36px;
      padding: 0 16px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      background: var(--accent);
      color: var(--accent-ink);
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: opacity var(--dur-fast) var(--ease-atelier);
    }
    .btn-primary:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <main class="app-shell">
    <section class="surface-card">
      <div class="micro-label">${palette.name.toUpperCase()} · ${layout.name.toUpperCase()}</div>
      <h1 style="font-size: 30px; margin-top: 10px;">${typo.sampleTitle}</h1>
      <p style="color: var(--ink-secondary); margin: 12px 0 24px;">
        Atelier 디자인 토큰이 사전 주입된 스타터 템플릿입니다. 이 구조를 기반으로 앱의 핵심 인터랙션을 구축하세요.
      </p>
      <button class="btn-primary" type="button">시작하기</button>
    </section>
  </main>
</body>
</html>`;
  }

  return {
    get palettes() {
      return getMergedPalettes();
    },
    getPalettes: getMergedPalettes,
    layouts,
    typographies,
    antiPatterns,
    auditChecklist,
    toggleFavorite,
    saveNote,
    saveCustomStyle,
    deleteCustomStyle,
    calcContrastRatio,
    exportMergedCatalogJson,
    importCatalogJson,
    recommend,
    generateCssTokens,
    generatePromptBrief,
    generateStarterHtml
  };
})();
