import { defineAsset } from '../../../../../shared/assetBase.js';
import { circ, easeOut, TAU } from '../../../../../shared/zombieBase.js';

// Nuvem de poeira da decolagem/aterrissagem do Saltador (anel de poeira radial).
export default defineAsset({
  id: 'landing-dust', kind: 'effect', label: 'Poeira de salto', description: 'Anel de poeira que se expande e some.',
  cell: [56, 56], duration: 0.7, frames: 8, loop: false,
  draw(ctx, t) {
    const k = easeOut(t);
    ctx.save(); ctx.strokeStyle = `rgba(230,220,200,${0.5 * (1 - t)})`; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, 4 + k * 22, 0, TAU); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3, r = 5 + k * 17 + (i % 3) * 2;
      circ(ctx, Math.cos(a) * r, Math.sin(a) * r, 2.2 + k * 3.4 + (i % 2), `rgba(184,171,148,${0.62 * (1 - t)})`);
    }
  },
});
