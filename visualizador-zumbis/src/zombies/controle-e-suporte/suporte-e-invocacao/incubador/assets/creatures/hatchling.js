import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, line, bump } from '../../../../../../shared/zombieBase.js';

// Filhote do Incubador (larva amarelada de cabeça escura) — PERSONAGEM INDEPENDENTE.
// Sai do ovo e segue andando/atacando sozinho. Aponta para +X.
export function drawHatchling(ctx, ph, o = {}) {
  const n = 6, amp = o.amp ?? 1.3, bite = o.bite ?? 0;
  ctx.save(); ctx.scale(o.scale ?? 1, o.scale ?? 1); ctx.translate(o.adv ?? 0, 0);
  ell(ctx, -1, 2.2, 8.5, 3.4, 'rgba(0,0,0,0.25)');
  const pts = Array.from({ length: n }, (_, i) => [4 - i * 2.6, Math.sin(ph - i * 1.0) * amp * (0.4 + i * 0.12)]);
  for (let i = n - 1; i >= 1; i--) {
    circ(ctx, pts[i][0], pts[i][1], 2.9 - i * 0.22, '#e8d98a');
    ell(ctx, pts[i][0] - 0.3, pts[i][1], 0.55, 2.4 - i * 0.2, '#b59a4a');
  }
  for (const s of [-1, 1]) for (const i of [1, 3]) line(ctx, pts[i][0], pts[i][1] + s * 2.4, pts[i][0] + Math.sin(ph + i) * 1.2, pts[i][1] + s * 4, 0.6, '#8a7a3a'); // perninhas
  const [hx, hy] = pts[0];
  circ(ctx, hx, hy, 3.3, '#6a4a2a');
  circ(ctx, hx - 0.8, hy - 2.9, 0.9, '#3a2a18'); circ(ctx, hx - 0.8, hy + 2.9, 0.9, '#3a2a18');           // chifrinhos
  circ(ctx, hx + 1.2, hy - 1.5, 1, '#0d0a08'); circ(ctx, hx + 1.2, hy + 1.5, 1, '#0d0a08');                   // olhos grandes
  circ(ctx, hx + 1.5, hy - 1.7, 0.3, '#fff'); circ(ctx, hx + 1.5, hy + 1.3, 0.3, '#fff');
  ell(ctx, hx + 3, hy, 0.6 + bite, 0.9 + bite * 0.8, '#2a0f0f');
  ctx.restore();
}

export default defineAsset({
  id: 'hatchling', kind: 'creature', label: 'Filhote do ovo (personagem independente)',
  description: 'Criatura pequena que sai do ovo. Continua como personagem independente depois da eclosão.',
  cell: [30, 24], defaultAnim: 'walk',
  animations: {
    walk: { label: 'Andar', duration: 0.8, frames: 8, loop: true, draw: (ctx, t) => drawHatchling(ctx, t * TAU) },
    attack: { label: 'Atacar (cabeçada/mordida)', duration: 0.6, frames: 8, loop: true, draw: (ctx, t) => drawHatchling(ctx, t * TAU * 2, { bite: bump(t, 0.2, 0.8), adv: bump(t, 0.2, 0.8) * 2.5, amp: 0.9 }) },
  },
});
