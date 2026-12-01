import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, glow } from '../../../../../../shared/zombieBase.js';

// Projétil da HABILIDADE ESPECIAL do Cuspidor: glóbulo grande lançado em arco.
// params.h = altura (unid.) -> o glóbulo sobe e cresce; a sombra fica no chão.
export default defineAsset({
  id: 'acid-lob', kind: 'projectile', label: 'Glóbulo ácido (especial)',
  description: 'Bola grande e borbulhante lançada em arco; sombra separada no chão. params.h controla a altura.',
  cell: [44, 44], duration: 0.6, frames: 8, loop: true,
  draw(ctx, t, p = {}) {
    const h = p.h ?? 8, ph = t * TAU, s = 1 + h / 36;
    ell(ctx, 1, 2, 7, 5, `rgba(0,0,0,${0.3 - Math.min(0.15, h / 120)})`);
    ctx.save(); ctx.translate(0, -h * 0.55); ctx.scale(s, s);
    glow(ctx, 0, 0, 14, '#b6ff3c', 0.4);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + ph * 0.5; circ(ctx, Math.cos(a) * 5, Math.sin(a) * 5, 2.6 + Math.sin(ph * 2 + i) * 0.7, '#9be82a'); }
    circ(ctx, 0, 0, 6.2, '#b6ff3c');
    circ(ctx, 0, 0, 3.8, '#6bbf1d');
    circ(ctx, -2, -2.2, 1.4, '#f2ffcf'); circ(ctx, 2, 1.6, 0.9, '#e0ff9a');
    ctx.restore();
  },
});
