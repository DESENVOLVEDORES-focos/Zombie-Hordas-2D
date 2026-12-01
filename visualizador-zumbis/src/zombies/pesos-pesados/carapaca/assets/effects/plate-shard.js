import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, glow } from '../../../../../shared/zombieBase.js';

// Fragmentos de quitina que voam quando uma placa da Carapaça se parte.
// params.dir = direção principal (rad).
export default defineAsset({
  id: 'plate-shard', kind: 'effect', label: 'Fragmentos de placa',
  description: 'Lascas de quitina e gotas de ichor voando para fora.',
  cell: [56, 56], duration: 0.6, frames: 8, loop: false,
  draw(ctx, t, p = {}) {
    const dir = p.dir ?? -Math.PI / 2, R = rng(71), k = easeOut(t), a = 1 - seg(t, 0.4, 1);
    glow(ctx, 0, 0, 12, '#ffcf8a', 0.6 * (1 - seg(t, 0, 0.35)));
    for (let i = 0; i < 9; i++) {
      const an = dir + (R() - 0.5) * 2.6, d = (6 + R() * 18) * k;
      ctx.save(); ctx.translate(Math.cos(an) * d, Math.sin(an) * d); ctx.rotate(an + t * (3 + i)); ctx.globalAlpha *= a;
      ctx.fillStyle = i % 3 ? '#6a4f3a' : '#9a7a58'; const s = 1.6 + R() * 2.4;
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s, 0); ctx.lineTo(-s * 0.4, s * 0.8); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = `rgba(200,110,60,${0.8 * a})`;
    for (let i = 0; i < 5; i++) { const an = dir + (R() - 0.5) * 3, d = (4 + R() * 12) * k; ctx.beginPath(); ctx.arc(Math.cos(an) * d, Math.sin(an) * d, 0.9, 0, TAU); ctx.fill(); }
  },
});
