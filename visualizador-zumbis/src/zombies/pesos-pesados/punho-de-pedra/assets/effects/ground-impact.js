import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, glow, circ } from '../../../../../shared/zombieBase.js';

// Impacto no chão do Punho de Pedra: ÁREA AMPLA que se expande (raio ~64): anéis de choque,
// rachaduras radiais, poeira e pedras voando. O último quadro mantém rachaduras e escombros.
export default defineAsset({
  id: 'ground-impact', kind: 'effect', label: 'Impacto no chão (área ampla)',
  description: 'Anéis de choque, rachaduras radiais, poeira e pedras. Cobre uma área larga.',
  cell: [160, 160], duration: 1.1, frames: 12, loop: false,
  draw(ctx, t) {
    const R = rng(77), k = easeOut(seg(t, 0, 0.7)), fade = 1 - seg(t, 0.55, 1);
    glow(ctx, 0, 0, 66 * k, '#3a342c', 0.42 * (1 - t * 0.5), 10);               // chão amassado
    ctx.strokeStyle = '#1c1812'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 13; i++) {                                                // rachaduras
      const a = (i / 13) * TAU + R() * 0.3, L = (30 + R() * 34) * k;
      ctx.lineWidth = 2.2 - (i % 3) * 0.5; ctx.beginPath(); ctx.moveTo(0, 0);
      for (let s = 1; s <= 5; s++) { const d = (L * s) / 5, o = (R() - 0.5) * 5; ctx.lineTo(Math.cos(a) * d - Math.sin(a) * o, Math.sin(a) * d + Math.cos(a) * o); }
      ctx.stroke();
    }
    for (const [d, w, al] of [[1, 4, 0.9], [0.72, 2.4, 0.6], [0.46, 1.6, 0.45]]) {   // anéis de choque
      const rr = 66 * k * d; if (rr < 2) continue;
      ctx.strokeStyle = `rgba(230,210,170,${al * fade})`; ctx.lineWidth = w * (1 - t * 0.5); ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {                                                // poeira
      const a = R() * TAU, d = (10 + R() * 52) * k; circ(ctx, Math.cos(a) * d, Math.sin(a) * d, 4 + 8 * k * R(), `rgba(176,160,132,${0.5 * fade})`);
    }
    for (let i = 0; i < 12; i++) {                                                // pedras
      const a = R() * TAU, sp = 24 + R() * 40, d = sp * easeOut(seg(t, 0.02, 0.75)), arc = Math.sin(Math.PI * seg(t, 0.02, 0.75)) * 8 * (i % 3);
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d - arc); ctx.rotate(a + t * 5); ctx.fillStyle = i % 2 ? '#7a7468' : '#4f4a42';
      const s = 1.6 + R() * 2.4; ctx.fillRect(-s, -s * 0.7, s * 2, s * 1.4); ctx.restore();
    }
    glow(ctx, 0, 0, 20, '#ffb347', 0.6 * (1 - seg(t, 0, 0.25)));
  },
});
