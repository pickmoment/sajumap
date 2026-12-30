import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const web = read('dist/index.html'),
  offline = read('output/sajumap.html');
const program = read('dist/assets/app.js'),
  css = read('dist/assets/theme.css');
assert.ok(web.includes('./assets/app.js?') && web.includes('./assets/theme.css?'));
for (const script of [program, read('dist/assets/theme.js')]) {
  assert.ok(offline.includes('<script>' + script + '</script>'));
  assert.ok(offline.includes('sha256-' + createHash('sha256').update(script).digest('base64')));
}
assert.ok(offline.includes('<style>' + css + '</style>'));
assert.doesNotMatch(offline, /<(?:script|link|img) [^>]*(?:src|href)=(?!"data:image\/)/);
const bytes = (name) => readFileSync(new URL('../' + name, import.meta.url));
const manifest = JSON.parse(read('dist/icons/app.webmanifest'));
assert.ok(web.includes('href="./icons/app.webmanifest"'));
const { appId, homepage } = JSON.parse(read('package.json'));
assert.equal(appId, 'com.pickmoment.sajumap');
const pages = new URL(homepage);
const manifestUrl = new URL('./icons/app.webmanifest', pages);
assert.equal(manifest.id, pages.pathname);
for (const base of [pages, new URL('http://localhost:4173/')]) {
  const url = new URL('./icons/app.webmanifest', base);
  assert.equal(new URL(manifest.start_url, url).href, base.href);
  assert.equal(new URL(manifest.scope, url).href, base.href);
}
for (const [, path] of web.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
  const url = new URL(path, pages);
  assert.ok(url.href.startsWith(homepage), path);
  assert.ok(bytes('dist/' + url.pathname.slice(pages.pathname.length)).length, path);
}
for (const file of ['sajumap.svg', 'favicon.png', 'apple-touch-icon.png']) {
  assert.ok(web.includes('./icons/' + file));
  const icon = bytes('dist/icons/' + file);
  assert.deepEqual(icon, bytes('src/icons/' + file));
  assert.ok(offline.includes(';base64,' + icon.toString('base64')));
}
for (const { src, sizes } of manifest.icons) {
  assert.equal(new URL(src, manifestUrl).href, new URL('icons/' + src, pages).href);
  const icon = bytes('dist/icons/' + src);
  assert.equal(icon.readUInt32BE(16) + 'x' + icon.readUInt32BE(20), sizes);
}
assert.deepEqual(bytes('output/sajumap.ico'), bytes('src/icons/favicon.ico'));
const ids = [...web.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length);
for (const m of web.matchAll(/ (?:for|data-view)="([^"]+)"/g)) assert.ok(ids.includes(m[1]), m[1]);
assert.doesNotMatch(web, /data-view="flow"|id="pillarDetail"/);
assert.match(
  web,
  /<section id="chart"[^>]*>[\s\S]*?id="overview"[\s\S]*?<section id="flow"[^>]*>[\s\S]*?id="calendar"[\s\S]*?<\/section>\s*<\/section>/,
);
console.log('웹·오프라인 빌드 일치 및 화면 연결 검사 통과');
