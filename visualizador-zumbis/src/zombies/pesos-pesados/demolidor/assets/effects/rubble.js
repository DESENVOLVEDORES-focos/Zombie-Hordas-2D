import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, circ } from '../../../../../shared/zombieBase.js';

// Entulho do esmagamento: pedaços de concreto lançados + poeira; permanecem no chão no fim.
export default defineAsset({
  id: 'rubble', kind: 'effect', label: 'Entulho e poeira',
  description: 'Pedaços de concreto voando em arco e poeira; o último quadro mantém o entulho no chão.',
  cell: [90, 90], duration: 0.9, frames: 10, loop: false,
  draw(ctx, t) {
    const R = rng(51), fade = 1 - seg(t, 0.5, 1);
    for (let i = 0; i < 9; i++) { const a = R() * TAU, d = (8 + R() * 30) * easeOut(seg(t, 0, 0.7)); circ(ctx, Math.cos(a) * d, Math.sin(a) * d, 4 + R() * 7, `rgba(170,160,145,${0.55 * fade})`); }
    for (let i = 0; i < 16; i++) {
      const a = R() * TAU, sp = 14 + R() * 30, d = sp * easeOut(seg(t, 0.02, 0.7)), h = Math.sin(Math.PI * seg(t, 0.02, 0.7)) * (4 + R() * 9);
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d - h); ctx.rotate(a * 3 + t * 6);
      ctx.fillStyle = i % 3 ? '#8a8c8a' : i % 2 ? '#6a6c6a' : '#a6a8a4'; const s = 1.4 + R() * 2.6;
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s * 0.8, -s); ctx.lineTo(s, s * 0.7); ctx.lineTo(-s * 0.6, s); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  },
});
