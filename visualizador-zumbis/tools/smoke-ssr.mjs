// Teste de fumaça: renderiza o <App/> no servidor (sem navegador) para detectar erros de
// renderização/importação. Uso: node tools/smoke-ssr.mjs
import { createServer } from 'vite';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const mod = await vite.ssrLoadModule('/src/App.tsx');
  const html = renderToString(createElement(mod.default));
  const names = (html.match(/text-\[13px\] text-zinc-100/g) || []).length;
  console.log('SSR ok:', html.length, 'bytes;', names, 'zumbis listados na barra lateral');
} catch (e) {
  console.error('SSR falhou:', e);
  process.exitCode = 1;
} finally {
  await vite.close();
}
