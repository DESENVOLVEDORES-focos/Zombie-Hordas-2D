import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, line, glow, seg, smooth, easeOut, bump, lerp } from '../../../../../../shared/zombieBase.js';
import { drawHatchling } from './hatchling.js';

// Ovo do Incubador (asset separado do corpo e da criatura).
//  idle    : balança em loop
//  release : é solto pelo Incubador, descreve um arco e pousa (sombra no chão)
//  hatch   : balança, racha, a casca abre e o filhote sai. NÃO é cortada: o último
//            quadro mostra as cascas abertas; params.worm=false esconde o filhote
//            (quando a criatura independente assume).
const SHELL = '#ece0b8', SPOT = '#b59a5a', EDGE = '#8a7a50';

function egg(ctx, o = {}) {
  ctx.save(); ctx.rotate(o.rot ?? 0);
  ell(ctx, 0, 0, 5.4, 6.8, SHELL); ell(ctx, -1.2, -1.6, 2, 2.8, '#f8f0d4');
  circ(ctx, 1.8, 2, 0.9, SPOT); circ(ctx, -2, 2.8, 0.6, SPOT); circ(ctx, 2.2, -2.6, 0.7, SPOT);
  ctx.restore();
}
function cracks(ctx, k) {
  ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 0.7; ctx.lineJoin = 'round';
  const seqs = [[[0, -6.5], [-1.4, -3.5], [0.8, -1.5], [-1, 1.2]], [[3.6, -4.4], [2, -2.2], [3.4, 0.4]], [[-4, 2], [-2, 3.6], [-3, 6]], [[1, 6.6], [2, 3.6], [0.4, 2]]];
  seqs.forEach((s, j) => { const m = Math.max(0, Math.min(1, k * 4 - j * 0.6)), cnt = Math.max(2, Math.ceil(s.length * m)); if (m <= 0) return;
    ctx.beginPath(); s.slice(0, cnt).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); });
}
function shellHalf(ctx, side, open, rot) {   // metade de casca (side -1 / +1)
  ctx.save(); ctx.translate(0, side * open * 5.4); ctx.rotate(rot * side * open);
  ctx.fillStyle = SHELL; ctx.strokeStyle = EDGE; ctx.lineWidth = 0.6;
  const a0 = side < 0 ? Math.PI : 0, a1 = side < 0 ? TAU : Math.PI;
  ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 6.8, 0, a0, a1, false); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(70,45,20,0.6)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 5.4, 0, a0, a1, false); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export default defineAsset({
  id: 'egg', kind: 'creature', label: 'Ovo do Incubador', defaultAnim: 'hatch',
  description: 'Ovo que é liberado, racha e eclode completamente; o filhote sai e vira personagem independente.',
  cell: [40, 40],
  animations: {
    idle: { label: 'Parado (balança)', duration: 1.2, frames: 8, loop: true, draw: (ctx, t) => { ell(ctx, 1, 2.5, 6, 3.4, 'rgba(0,0,0,0.3)'); egg(ctx, { rot: Math.sin(t * TAU) * 0.1 }); } },
    release: {
      label: 'Liberado (arco e pouso)', duration: 0.8, frames: 8, loop: false,
      draw(ctx, t) {
        const h = 12 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * seg(t, 0.85, 1)) + 5 * bump(t, 0.9, 1) * 0;
        ell(ctx, 1, 2.5, 6 - h * 0.12, 3.4 - h * 0.07, `rgba(0,0,0,${0.3 - h * 0.012})`);
        ctx.save(); ctx.translate(0, -h * 0.6); ctx.scale(1 + h / 40, 1 + h / 40);
        egg(ctx, { rot: t * 3.2 * (1 - smooth(seg(t, 0.7, 1))) });
        ctx.restore();
      },
    },
    hatch: {
      label: 'Eclosão (completa)', duration: 2.2, frames: 12, loop: false,
      draw(ctx, t, p = {}) {
        const wob = Math.sin(t * TAU * 6) * 0.14 * Math.min(1, seg(t, 0, 0.2)) * (1 - seg(t, 0.5, 0.6));
        ell(ctx, 1, 2.5, 6.4, 3.6, 'rgba(0,0,0,0.3)');
        const split = smooth(seg(t, 0.55, 0.78));
        if (split <= 0) {
          ctx.save(); ctx.rotate(wob); egg(ctx);
          const gk = seg(t, 0.25, 0.55); if (gk > 0) glow(ctx, 0, 0, 12, '#ffd36b', 0.3 * gk);
          cracks(ctx, gk); ctx.restore(); return;
        }
        ctx.save(); ctx.rotate(0.15);
        if (p.worm !== false) {   // o filhote desliza para fora (uma só vez, sem corte)
          const k = easeOut(seg(t, 0.62, 1));
          ctx.save(); ctx.translate(lerp(-1, 9, k), 0); drawHatchling(ctx, t * TAU * 3, { scale: 0.7 + 0.3 * k, amp: 1.1 }); ctx.restore();
        }
        shellHalf(ctx, -1, split, 0.5); shellHalf(ctx, 1, split, 0.5);
        ctx.restore();
      },
    },
  },
});
