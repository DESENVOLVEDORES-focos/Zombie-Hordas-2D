import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, glow, circ } from '../../../../../shared/zombieBase.js';

// Faíscas de ricochete na armadura do Blindado: clarão, anel e faíscas em leque.
// params.dir = direção do ricochete (rad). Reação visual ao impacto.
export default defineAsset({
  id: 'armor-sparks', kind: 'effect', label: 'Faíscas de impacto na armadura',
  description: 'Clarão de impacto + anel + faíscas em leque. params.dir = ângulo do ricochete.',
  cell: [48, 48], duration: 0.45, frames: 8, loop: false,
  draw(ctx, t, p = {}) {
    const dir = p.dir ?? 0, R = rng(19), k = easeOut(t), a = 1 - t;
    glow(ctx, 0, 0, 12 * (1 - t * 0.4), '#fff3b0', 0.9 * (1 - seg(t, 0, 0.5)));
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 1.4 * a + 0.3; ctx.beginPath(); ctx.arc(0, 0, 2 + 10 * k, 0, TAU); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const an = dir + (R() - 0.5) * 2.0, d0 = 4 * k, d1 = (8 + R() * 14) * k;
      ctx.strokeStyle = i % 3 ? `rgba(255,214,110,${a})` : `rgba(255,255,255,${a})`; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(an) * d0, Math.sin(an) * d0); ctx.lineTo(Math.cos(an) * d1, Math.sin(an) * d1); ctx.stroke();
    }
    circ(ctx, 0, 0, 2 * (1 - t), '#ffffff');
  },
});
