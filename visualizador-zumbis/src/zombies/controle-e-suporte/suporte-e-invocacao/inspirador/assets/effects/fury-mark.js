import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, glow } from '../../../../../../shared/zombieBase.js';

// Marca de fúria sobre um aliado inspirado: símbolo de raiva pulsante + vapor.
export default defineAsset({
  id: 'fury-mark', kind: 'effect', label: 'Marca de fúria (aliado inspirado)',
  description: 'Símbolo de raiva vermelho e vapor sobre os aliados afetados.',
  cell: [40, 40], duration: 0.6, frames: 8, loop: true,
  draw(ctx, t) {
    const ph = t * TAU, s = 1 + 0.12 * Math.sin(ph * 2);
    glow(ctx, 0, 0, 16, '#ff3a20', 0.35);
    ctx.save(); ctx.scale(s, s); ctx.strokeStyle = '#ff3a20'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4; ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 4, a + Math.PI * 0.55, a + Math.PI * 1.45); ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; circ(ctx, Math.sin(i * 2) * 7, -8 - k * 10, 2 + k * 2, `rgba(255,150,120,${0.5 * (1 - k)})`); }
  },
});
