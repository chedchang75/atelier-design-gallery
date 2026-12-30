# ATELIER — 프리미엄 HTML 앱 양식 갤러리 & `/디자인개편` 단일 원본 시스템

AI티가 나는 기본 템플릿을 완전히 배제하고, **PC·모바일 어디서든 눈으로 비교·관리하는 전용 디자인 갤러리**와 **어느 환경에서도 동일한 스타일을 참조하는 글로벌 스킬(`/디자인개편`)**을 GitHub 기반 단일 원본(`catalog/styles.json`)으로 연결한 시스템입니다.

---

## 라이브 접속 & 원격 원본 주소

- **모바일 & PC 라이브 갤러리 (GitHub Pages):** https://chedchang75.github.io/atelier-design-gallery/
- **풀페이지 스타일 데모 예시:** https://chedchang75.github.io/atelier-design-gallery/showcase.html?style=swiss-porcelain
- **단일 원본 카탈로그 (Raw JSON):** https://raw.githubusercontent.com/chedchang75/atelier-design-gallery/main/catalog/styles.json
- **GitHub 저장소:** https://github.com/chedchang75/atelier-design-gallery

---

## 구조 (Single Source of Truth)

```text
atelier-design-gallery/
├── index.html                   # 단일 파일 완전 내장 갤러리 (PC/모바일 오프라인·웹 모두 지원)
├── showcase.html                # 100vh 풀페이지 실물 앱 데모 뷰어
├── src/index.template.html      # index.html 빌드 템플릿
├── styles.css                   # 호스트 갤러리 & 모바일 반응형 스타일시트
├── design-system-data.js        # 추천 엔진 · WCAG 대비 계산 · 코드/프롬프트 생성기
├── app.js                       # 인터랙티브 갤러리 · 라이브 스튜디오 · 커스텀 스타일 관리
├── catalog/
│   ├── styles.json              # ★ 단일 원본 (14대 비-AI 스타일 + 즐겨찾기 + 메모 + 커스텀)
│   └── styles-bundle.js         # 브라우저 번들 (자동 생성)
├── demos/                       # 14종 스타일별 개별 데모 런처
├── scripts/sync-catalog.js      # styles.json → index.html / bundle / demos 자동 빌드 스크립트
└── skill/디자인개편/             # Antigravity 글로벌 스킬 원본 (어떤 PC에서도 설치 가능)
```

---

## 다른 PC·환경에서도 `/디자인개편` 스킬 쓰기

`skill/디자인개편/` 폴더를 Antigravity 글로벌 스킬 경로(`~/.gemini/config/skills/디자인개편/`)로 복사하면, **로컬에 이 갤러리 폴더가 없는 다른 PC나 클라우드 환경에서도** `/디자인개편` 스킬이 자동으로 GitHub Raw JSON(`catalog/styles.json`)을 읽어 최신 스타일과 즐겨찾기를 그대로 반영합니다.

---

## 스타일 추가 및 업데이트 절차

1. `catalog/styles.json`에 새 스타일을 추가하거나 갤러리 UI에서 **`JSON 내보내기`**로 내려받아 덮어씁니다.
2. 빌드 및 푸시:
   ```bash
   node scripts/sync-catalog.js
   git add .
   git commit -m "Update design styles catalog"
   git push
   ```
3. 푸시 즉시 **GitHub Pages(모바일/PC 웹)**와 **모든 환경의 `/디자인개편` 스킬**에 자동 반영됩니다.
