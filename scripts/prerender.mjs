// 빌드 후 dist/index.html의 #root 안에 서버 렌더링(SSR) 정적 본문을 주입한다.
// JS를 실행하지 않는 크롤러/AI 봇(GPTBot·ClaudeBot·PerplexityBot 등)도 페이지 내용을 읽을 수 있게 하기 위함.
// 클라이언트(React createRoot)는 마운트되면 이 정적 본문을 실제 앱 렌더로 대체한다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(rootDir, 'dist', 'index.html');
const ssrEntry = path.join(rootDir, 'dist-ssr', 'entry-server.js');

if (!fs.existsSync(ssrEntry)) {
  throw new Error(`SSR bundle not found: ${ssrEntry} (run "vite build --ssr src/entry-server.jsx --outDir dist-ssr" first)`);
}

const { render } = await import(pathToFileURL(ssrEntry).href);
const appHtml = render();

let html = fs.readFileSync(htmlPath, 'utf8');
if (!html.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html 에서 <div id="root"></div> 를 찾지 못했습니다.');
}
html = html.replace(
  '<div id="root"></div>',
  `<div id="root"><!-- prerender: 빌드 시 SSR 결과. React 마운트 시 대체됨. -->${appHtml}</div>`,
);
fs.writeFileSync(htmlPath, html, 'utf8');

const rootText = appHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
console.log(`[prerender] injected ${appHtml.length} chars into dist/index.html (text ${rootText.length} chars)`);
