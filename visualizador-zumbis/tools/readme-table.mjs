// Gera a tabela de personagens do README.md a partir do código (node tools/readme-table.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { categories } from '../src/zombies/categories.js';
import { allAssets } from '../src/shared/defineCharacter.js';
import { STD_ANIMS } from '../src/shared/zombieBase.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = ['| Categoria | Zumbi · pasta | Animações | Não existem (N/A) | Assets separados |', '| --- | --- | --- | --- | --- |'];
for (const c of categories) {
  for (const id of c.zombies) {
    const ch = (await import(pathToFileURL(path.join(ROOT, 'src/zombies', c.path, id, 'index.js')).href)).default;
    const have = Object.keys(ch.animations);
    const na = STD_ANIMS.filter((k) => !ch.animations[k]);
    const assets = allAssets(ch).map((a) => `\`${a.id}\` (${a.kind === 'projectile' ? 'projétil' : a.kind === 'creature' ? 'criatura' : 'efeito'})`).join(', ');
    rows.push(`| ${c.short || c.label} | **${ch.name}** · \`${ch.folder}\` | ${have.map((k) => `\`${k}\``).join(' ')} | ${na.length ? na.map((k) => `\`${k}\``).join(' ') : '—'} | ${assets} |`);
  }
}
const f = path.join(ROOT, 'README.md'), md = fs.readFileSync(f, 'utf8');
const out = md.replace(/<!-- TABELA:INICIO -->[\s\S]*<!-- TABELA:FIM -->/, `<!-- TABELA:INICIO -->\n${rows.join('\n')}\n<!-- TABELA:FIM -->`);
fs.writeFileSync(f, out);
console.log('README atualizado com', rows.length - 2, 'personagens');
