/**
 * Synchronizes catalog/styles.json (Single Source of Truth) into:
 * 1. catalog/styles-bundle.js  (browser data bundle)
 * 2. index.html                (100% self-contained mobile & desktop standalone HTML — zero external CSS/JS file dependencies!)
 * 3. demos/01-<id>.html ...    (clickable per-style full-page demo launchers on desktop)
 *
 * Usage: node scripts/sync-catalog.js
 */

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const catalogPath = path.join(root, "catalog", "styles.json");
const bundlePath = path.join(root, "catalog", "styles-bundle.js");
const templatePath = path.join(root, "src", "index.template.html");
const stylesCssPath = path.join(root, "styles.css");
const dataJsPath = path.join(root, "design-system-data.js");
const appJsPath = path.join(root, "app.js");
const outputIndexPath = path.join(root, "index.html");
const demosDir = path.join(root, "demos");

const raw = fs.readFileSync(catalogPath, "utf8");
const catalog = JSON.parse(raw);

if (!Array.isArray(catalog.styles) || catalog.styles.length === 0) {
  throw new Error("catalog/styles.json must contain a non-empty styles array.");
}

// 1. Write browser-loadable bundle
const bundleSource = `// AUTO-GENERATED from catalog/styles.json by scripts/sync-catalog.js
window.ATELIER_CATALOG = ${JSON.stringify(catalog, null, 2)};
`;
fs.writeFileSync(bundlePath, bundleSource, "utf8");

// 2. Build 100% self-contained index.html (works directly on Android/iOS file viewers, KakaoTalk, Drive, and PC!)
const escapeScriptClose = (js) => js.replace(/<\/script>/gi, "<\\/script>");
const templateHtml = fs.readFileSync(templatePath, "utf8");
const cssText = fs.readFileSync(stylesCssPath, "utf8");
const dataJs = fs.readFileSync(dataJsPath, "utf8");
const appJs = fs.readFileSync(appJsPath, "utf8");

const inlineStyleTag = `<style>\n${cssText}\n  </style>`;
const inlineScriptTags = [
  `<script>\n${escapeScriptClose(bundleSource)}\n  </script>`,
  `<script>\n${escapeScriptClose(dataJs)}\n  </script>`,
  `<script>\n${escapeScriptClose(appJs)}\n  </script>`
].join("\n  ");

const builtIndex = templateHtml
  .replace("<!-- INLINE_STYLES_PLACEHOLDER -->", () => inlineStyleTag)
  .replace("<!-- INLINE_SCRIPTS_PLACEHOLDER -->", () => inlineScriptTags);

if (
  builtIndex.includes("<!-- INLINE_STYLES_PLACEHOLDER -->") ||
  builtIndex.includes("<!-- INLINE_SCRIPTS_PLACEHOLDER -->")
) {
  throw new Error("Failed to inject inline CSS/JS into index.html template.");
}

fs.writeFileSync(outputIndexPath, builtIndex, "utf8");

// 3. Clean & regenerate per-style desktop demo launchers in demos/
fs.mkdirSync(demosDir, { recursive: true });
for (const existing of fs.readdirSync(demosDir)) {
  if (existing.endsWith(".html")) {
    fs.unlinkSync(path.join(demosDir, existing));
  }
}

catalog.styles.forEach((style, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const filename = `${num}-${style.id}.html`;
  const targetUrl = `../showcase.html?style=${encodeURIComponent(style.id)}`;
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${style.name} (${style.nameKr}) — ATELIER 풀페이지 데모</title>
  <meta http-equiv="refresh" content="0; url=${targetUrl}" />
  <script>location.replace(${JSON.stringify(targetUrl)});</script>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: ${style.tokens.bgCanvas};
      color: ${style.tokens.inkPrimary};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    a { color: ${style.tokens.accent}; }
  </style>
</head>
<body>
  <p>${style.name} (${style.nameKr}) 풀페이지 데모로 이동 중입니다... <a href="${targetUrl}">바로 열기</a></p>
</body>
</html>
`;
  fs.writeFileSync(path.join(demosDir, filename), html, "utf8");
});

console.log(
  `Synced ${catalog.styles.length} styles -> standalone index.html (${Math.round(builtIndex.length / 1024)} KB) + catalog/styles-bundle.js + demos/*.html`
);
