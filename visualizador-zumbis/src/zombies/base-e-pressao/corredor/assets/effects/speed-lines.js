import { defineAsset } from '../../../../../shared/assetBase.js';
import { line } from '../../../../../shared/zombieBase.js';

// Riscos de velocidade deixados atrás do Corredor. Loop contínuo; origem = centro do tronco.
export default defineAsset({
  id: 'speed-lines', kind: 'effect', label: 'Riscos de velocidade',
  description: 'Faixas brancas que escapam para trás durante a corrida.',
  cell: [44, 32], origin: [38, 16], duration: 0.4, frames: 8, loop: true,
  draw(ctx, t) {
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 0.21) % 1, y = (i - 2) * 5.2, len = 9 + (i % 3) * 4;
      const x0 = -7 - k * 22;
      ctx.globalAlpha = (1 - k) * 0.75;
      line(ctx, x0, y, x0 - len, y, 1.3, '#f2f6f8');
    }
    ctx.globalAlpha = 1;
  },
});
