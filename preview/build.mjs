import { createRequire } from 'node:module';
import { readdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let esbuild;
try { esbuild = require('esbuild'); } catch { esbuild = require('/opt/npm-tools/node_modules/esbuild'); }
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');

const files = [];
const walk = d => readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name)));
walk(path.join(root, 'app'));
const pages = files.filter(f => !f.endsWith('_layout.tsx'));
const url = f => '/' + path.relative(path.join(root, 'app'), f).replace('.tsx', '').replace('(tabs)/', '').replace(/^index$/, '');
writeFileSync(path.join(here, 'routes.ts'), pages.map((f, i) => `import P${i} from '${f.replace('.tsx', '')}';`).join('\n')
  + `\nimport tabs from '${path.join(root, 'app/(tabs)/_layout')}';\nexport const tabsLayout = tabs;\nexport const routes: Record<string, any> = {${pages.map((f, i) => `'${url(f)}': P${i}`).join(', ')}};\n`);
writeFileSync(path.join(here, 'entry.tsx'), `import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport Layout from '../app/_layout';\ncreateRoot(document.getElementById('root')!).render(<Layout />);\n`);

const shim = n => path.join(here, 'shims', n);
const map = {
  'react-native': 'react-native.tsx', 'react-native-svg': 'svg.tsx', 'react-native-safe-area-context': 'expo.tsx', 'expo-router': 'router.tsx',
  'expo-status-bar': 'expo.tsx', 'expo-secure-store': 'expo.tsx', 'expo-image-picker': 'expo.tsx', 'expo-file-system': 'expo.tsx',
};
const result = await esbuild.build({
  entryPoints: [path.join(here, 'entry.tsx')], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, nodePaths: ['/opt/npm-tools/node_modules', path.join(root, 'node_modules')],
  plugins: [{ name: 'shims', setup(b) {
    b.onResolve({ filter: /^(react-native|expo)/ }, a => map[a.path] ? { path: shim(map[a.path]) } : undefined);
    b.onResolve({ filter: /db\/driver$/ }, () => ({ path: shim('driver.ts') }));
    b.onResolve({ filter: /db\/storage$/ }, a => a.importer.includes('preview') ? undefined : { path: shim('storage.ts') });
  } }],
});
const js = result.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync(path.join(here, 'dist/index.html'), `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>RepRift prévia</title>
<style>:root{color-scheme:dark}html,body{margin:0;height:100%;background:#08060e;color:#fff;font-family:Menlo,ui-monospace,monospace}#root{display:flex;flex-direction:column;height:100dvh;max-width:430px;margin:0 auto;overflow:hidden;background:#120e1c}#root>div{flex:1;min-height:0;display:flex;flex-direction:column}input,textarea,button{font-family:inherit}[data-scroll]{scrollbar-width:none}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
console.log('preview/dist/index.html', Math.round(js.length / 1024), 'kB');
