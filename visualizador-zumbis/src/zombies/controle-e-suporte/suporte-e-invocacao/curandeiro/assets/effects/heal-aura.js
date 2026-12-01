import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, easeOut, rrect, glow } from '../../../../../../shared/zombieBase.js';

// Aura de cura: disco verde translúcido com borda, anéis girando e cruzes ao redor.
// t = 0 -> 1 expande até o raio máximo; params.r (opcional) fixa o raio; params.ph = fase de pulsação.
export default defineAsset({
  id: 'heal-aura', kind: 'effect', label: 'Aura de cura',
  description: 'Área circular de cura (apenas visual) que se expande a partir do Curandeiro.',
  cell: [140, 140], duration: 1.2, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const r = p.r ?? 62 * easeOut(t), ph = p.ph ?? t * TAU * 3;
    if (r < 1) return;
    glow(ctx, 0, 0, r * 1.15, '#46e08a', 0.55, r * 0.35);
    ctx.fillStyle = 'rgba(70,224,138,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(150,255,200,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,255,200,0.5)'; ctx.lineWidth = 0.8; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -ph * 4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(150,255,200,${0.35 + 0.25 * Math.sin(ph)})`; ctx.beginPath(); ctx.arc(0, 0, r * 0.33, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) {   // cruzes girando na borda
      const a = (i / 8) * TAU + ph * 0.1;
      ctx.save(); ctx.translate(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.rotate(a + Math.PI / 2);
      ctx.globalAlpha *= 0.85; rrect(ctx, -2.8, -0.9, 5.6, 1.8, 0.4, '#e8fff0'); rrect(ctx, -0.9, -2.8, 1.8, 5.6, 0.4, '#e8fff0'); ctx.restore();
    }
  },
});
