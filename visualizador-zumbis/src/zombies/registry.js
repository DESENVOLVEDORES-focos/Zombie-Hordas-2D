// Registro de todos os personagens (usado pelo visualizador, via Vite).
// Cada pasta de personagem expõe um `index.js` com o personagem completo.
// Para integrar a um jogo, importe diretamente: import comum from './base-e-pressao/comum/index.js'
import { categories } from './categories.js';

const modules = import.meta.glob('./**/index.js', { eager: true });
const byId = {};
for (const m of Object.values(modules)) if (m.default && m.default.id) byId[m.default.id] = m.default;

export const groups = categories.map((c) => ({ ...c, zombies: c.zombies.map((id) => byId[id]).filter(Boolean) }));
export const allZombies = groups.flatMap((g) => g.zombies);
