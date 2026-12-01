import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, line, poly, bump, seg, smooth } from '../../../../../../shared/zombieBase.js';

// Criatura transportada/liberada — pequeno bicho peludo de orelhas pontudas e olhos vermelhos.
// PERSONAGEM INDEPENDENTE: preso na gaiola (carried), salta para fora (leap) e depois
// anda (walk) e ataca (attack) sozinho; nunca retorna ao Transportador.
// params.tint = cor do pelo. Aponta para +X.
export function drawCritter(ctx, ph, o = {}) {
  const fur = o.tint ?? '#6b5a4a', dark = '#3d3229', bite = o.bite ?? 0, ry = o.sy ?? 1;
  ctx.save(); ctx.scale(o.scale ?? 1, o.scale ?? 1); ctx.translate(o.adv ?? 0, 0);
  if (!o.noShadow) ell(ctx, 0, 2.2, 6, 3, 'rgba(0,0,0,0.25)');
  for (const s of [-1, 1]) for (const k of [0, 1]) {  // perninhas correndo
    const sw = Math.sin(ph * 2 + k * Math.PI + (s > 0 ? 0.8 : 0)) * 1.8;
    line(ctx, 1.5 - k * 3.6, s * 2.4 * ry, 1.5 - k * 3.6 + sw, s * 4.2 * ry, 0.9, dark);
  }
  line(ctx, -4.5, 0, -9, Math.sin(ph) * 2, 0.9, dark);                       // rabo
  ell(ctx, 0, 0, 5, 3.3 * ry, fur);
  ell(ctx, -0.5, 0, 3, 1.4 * ry, dark, 0);
  ell(ctx, 4.8, 0, 2.6, 2.4 * ry, fur);                                       // cabeça
  poly(ctx, [[3.8, -2], [3, -4.4], [5, -2.8]], dark); poly(ctx, [[3.8, 2], [3, 4.4], [5, 2.8]], dark); // orelhas
  circ(ctx, 6, -1.1, 0.55, '#ff3a2a'); circ(ctx, 6, 1.1, 0.55, '#ff3a2a');
  ell(ctx, 7.3, 0, 0.5 + bite * 0.9, 0.6 + bite * 0.8, '#1a0a0a');
  if (bite > 0.3) { line(ctx, 7, -0.9, 7.8, -0.4, 0.4, '#f4eedc'); line(ctx, 7, 0.9, 7.8, 0.4, 0.4, '#f4eedc'); }
  ctx.restore();
}

export default defineAsset({
  id: 'critter', kind: 'creature', label: 'Criatura carregada / liberada (personagem independente)', defaultAnim: 'carried',
  description: 'Bicho pequeno: preso na gaiola do Transportador (carried), salta (leap) e segue como personagem separado (walk/attack).',
  cell: [30, 22],
  animations: {
    carried: { label: 'Carregada (debatendo-se na gaiola)', duration: 0.6, frames: 8, loop: true, draw: (ctx, t) => drawCritter(ctx, t * TAU * 2, { adv: Math.sin(t * TAU * 2) * 0.8, sy: 1.1, noShadow: true }) },
    leap: { label: 'Saltar para fora', duration: 0.6, frames: 8, loop: false, draw(ctx, t) { const h = 9 * Math.sin(Math.PI * t); ctx.save(); ctx.translate(0, -h * 0.4); ctx.scale(1 + h / 22, 1 + h / 22); drawCritter(ctx, t * TAU * 3, { noShadow: true }); ctx.restore(); ell(ctx, 0, 2.4, 6 - h * 0.3, 3 - h * 0.15, 'rgba(0,0,0,0.22)'); } },
    walk: { label: 'Correr (andar)', duration: 0.45, frames: 8, loop: true, draw: (ctx, t) => drawCritter(ctx, t * TAU) },
    attack: { label: 'Atacar (mordida)', duration: 0.5, frames: 8, loop: true, draw: (ctx, t) => drawCritter(ctx, t * TAU * 2, { bite: bump(t, 0.2, 0.8), adv: bump(t, 0.2, 0.8) * 2.4 }) },
  },
});
