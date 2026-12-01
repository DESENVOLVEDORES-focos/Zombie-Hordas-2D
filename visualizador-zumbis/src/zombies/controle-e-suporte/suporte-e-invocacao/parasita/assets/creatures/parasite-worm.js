import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, line, easeOutBack, bump } from '../../../../../../shared/zombieBase.js';

// Minhoca do Parasita — PERSONAGEM PEQUENO E INDEPENDENTE (não é parte do Parasita).
// Anda e ataca por conta própria; depois de liberada nunca volta ao ninho.
// Aponta para +X. Animações: walk (loop), attack (loop), emerge (saída do ninho).
export function drawWorm(ctx, ph, o = {}) {
  const n = 8, amp = o.amp ?? 1.7, bite = o.bite ?? 0, adv = o.adv ?? 0;
  ctx.save(); ctx.scale(o.scale ?? 1, o.scale ?? 1); ctx.translate(adv, 0);
  ell(ctx, -1, 1.8, 9, 3, 'rgba(0,0,0,0.25)');
  const pts = Array.from({ length: n }, (_, i) => [6 - i * 2.1, Math.sin(ph - i * 0.85) * amp * (0.35 + i * 0.12)]);
  for (let i = n - 1; i >= 0; i--) circ(ctx, pts[i][0], pts[i][1], 1.2 + (1 - i / n) * 1.3, i % 2 ? '#b86a58' : '#d98f78');
  const [hx, hy] = pts[0];
  circ(ctx, hx, hy, 2.6, '#e8a58f');
  circ(ctx, hx + 1, hy - 1.2, 0.5, '#1a0c0c'); circ(ctx, hx + 1, hy + 1.2, 0.5, '#1a0c0c');
  ell(ctx, hx + 2.2, hy, 0.8 + bite * 1.3, 1 + bite * 1.1, '#3a0f12');
  if (bite > 0.3) { line(ctx, hx + 2.6, hy - 1.2, hx + 3.6, hy - 0.5, 0.5, '#f4eedc'); line(ctx, hx + 2.6, hy + 1.2, hx + 3.6, hy + 0.5, 0.5, '#f4eedc'); }
  ctx.restore();
}

export default defineAsset({
  id: 'parasite-worm', kind: 'creature', label: 'Minhoca do Parasita (personagem independente)',
  description: 'Criatura pequena e independente. Após liberada continua andando e atacando; não some e não retorna ao Parasita.',
  cell: [30, 22], defaultAnim: 'walk',
  animations: {
    walk: { label: 'Andar', duration: 0.7, frames: 8, loop: true, draw: (ctx, t) => drawWorm(ctx, t * TAU) },
    attack: { label: 'Atacar (mordida repetida)', duration: 0.6, frames: 8, loop: true, draw: (ctx, t) => drawWorm(ctx, t * TAU * 2, { bite: bump(t, 0.2, 0.8), adv: bump(t, 0.2, 0.8) * 2.5, amp: 1.2 }) },
    emerge: { label: 'Sair do ninho', duration: 0.6, frames: 8, loop: false, draw: (ctx, t) => drawWorm(ctx, t * TAU * 1.5, { scale: 0.25 + 0.75 * easeOutBack(t), amp: 2.2 }) },
  },
});
