import { defineAsset } from '../../../../../../shared/assetBase.js';
import { rrect, circ, bump } from '../../../../../../shared/zombieBase.js';

// Cruzes e brilhos subindo de um aliado curado (marca visual do aliado afetado).
export default defineAsset({
  id: 'heal-sparkle', kind: 'effect', label: 'Brilho de cura sobre o aliado',
  description: 'Cruzes verdes e partículas que sobem do aliado afetado pela cura.',
  cell: [40, 52], origin: [20, 32], duration: 1, frames: 8, loop: false,
  draw(ctx, t) {
    for (let i = 0; i < 4; i++) {
      const k = Math.min(1, Math.max(0, t * 1.2 - i * 0.12)), a = bump(k, 0, 1);
      if (a <= 0) continue;
      const x = Math.sin(i * 2.3) * 8, y = -k * 24 - 2, s = 1 + (i % 2) * 0.5;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
      rrect(ctx, -3 * s, -1 * s, 6 * s, 2 * s, 0.5, '#7dffb0'); rrect(ctx, -1 * s, -3 * s, 2 * s, 6 * s, 0.5, '#7dffb0');
      ctx.restore();
      circ(ctx, -x * 0.7, y * 0.6 + 4, 0.9, `rgba(200,255,225,${a})`);
    }
  },
});
