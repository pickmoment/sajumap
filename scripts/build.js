import { bundle } from './bundle.js';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const mode = process.argv[2] || 'all';
if (!['all', 'web', 'offline'].includes(mode)) throw Error('Choose web, offline, or all');
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const template = await readFile('src/index.html', 'utf8');
const sourceCss = template.match(/<link rel="stylesheet" href="\.\/styles\/app\.css"\s*\/?\s*>/)?.[0];
const sourceJs = '<script type="module" src="./main.js"></script>';
const sourceTheme = '<script src="./theme.js"></script>';
const theme = (await readFile('src/theme.js', 'utf8')).replaceAll('\r\n', '\n');
if (!template.includes(sourceCss) || !template.includes(sourceJs) || !template.includes(sourceTheme))
  throw Error('Missing application entries');

const { js, css } = await bundle();
const digest = (data) => createHash('sha256').update(data).digest('base64');
const version = (data) =>
  digest(data)
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 12);
const web = template
  .replace(sourceTheme, '<script src="./assets/theme.js?v=' + version(theme) + '"></script>')
  .replace(sourceCss, '<link rel="stylesheet" href="./assets/theme.css?v=' + version(css) + '">')
  .replace(sourceJs, '<script defer src="./assets/app.js?v=' + version(js) + '"></script>');

if (mode !== 'offline') {
  await mkdir('dist/assets', { recursive: true });
  await Promise.all([
    cp('src/icons', 'dist/icons', { recursive: true }),
    writeFile('dist/index.html', web),
    writeFile('dist/assets/app.js', js),
    writeFile('dist/assets/theme.js', theme),
    writeFile('dist/assets/theme.css', css),
  ]);
  console.log('웹 배포 dist/index.html');
}
if (mode !== 'web') {
  let offline = template
    .replace(/^[ \t]*<link rel="manifest"[^>]*>\r?\n/m, '')
    .replace("img-src 'self' data:; manifest-src 'self';", 'img-src data:;')
    .replace("script-src 'self'", `script-src 'sha256-${digest(js)}' 'sha256-${digest(theme)}'`)
    .replace(sourceTheme, () => '<script>' + theme + '</script>')
    .replace(sourceCss, () => '<style>' + css + '</style>')
    .replace(sourceJs, () => '<script>' + js + '</script>');
  for (const file of ['sajumap.svg', 'favicon.png', 'apple-touch-icon.png']) {
    const mime = file.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
    const data = await readFile('src/icons/' + file, 'base64');
    offline = offline.replace('./icons/' + file, 'data:' + mime + ';base64,' + data);
  }
  await mkdir('output', { recursive: true });
  await writeFile('output/sajumap.html', offline);
  await cp('src/icons/favicon.ico', 'output/sajumap.ico');
  console.log('오프라인 output/sajumap.html');
}
