import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, easeOut, glow, rng } from '../../../../../shared/zombieBase.js';

// Pulso EMP: anéis elétricos que se expandem. t = 0 -> 1; params.r fixa o raio.
export default defineAsset({
  id: 'emp-pulse', kind: 'effect', label: 'Pulso EMP',
  description: 'Anéis azuis tracejados com faíscas ao longo da borda, expandindo-se do Elétrico.',
  cell: [180, 180], duration: 1.0, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const r = p.r ?? 84 * easeOut(t), a = 1 - t * 0.7, R = rng(5);
    if (r < 1) return;
    glow(ctx, 0, 0, r, '#7fe9ff', 0.28 * a, r * 0.6);
    for (const [k, w, al] of [[1, 2.4, 0.95], [0.82, 1.4, 0.6], [0.6, 1, 0.4]]) {
      ctx.strokeStyle = `rgba(160,240,255,${al * a})`; ctx.lineWidth = w; ctx.setLineDash(k === 1 ? [] : [5, 4]);
      ctx.beginPath(); ctx.arc(0, 0, r * k, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 1; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const ang = R() * TAU, l = 3 + R() * 6; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r); ctx.lineTo(Math.cos(ang) * (r + l), Math.sin(ang) * (r + l) + (R() - 0.5) * 3); ctx.stroke();
    }
  },
});
