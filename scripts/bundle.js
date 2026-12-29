import { build } from 'esbuild';
import { basename } from 'node:path';
export async function bundle() {
  const result = await build({
    entryPoints: { app: 'src/main.js', theme: 'src/styles/app.css' },
    outdir: 'dist/assets',
    write: false,
    bundle: true,
    minify: true,
    charset: 'utf8',
    target: 'es2022',
    format: 'iife',
    legalComments: 'inline',
    supported: { 'inline-script': false, 'inline-style': false },
  });
  const output = Object.fromEntries(result.outputFiles.map((f) => [basename(f.path), f.text]));
  const js = output['app.js'],
    css = output['theme.css'];
  if (!js || !css || /<\/script/i.test(js) || /<\/style/i.test(css))
    throw Error('Cannot build offline bundle');

  return { js, css };
}
