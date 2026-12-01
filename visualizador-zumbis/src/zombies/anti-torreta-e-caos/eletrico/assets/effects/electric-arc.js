import { defineAsset } from '../../../../../shared/assetBase.js';
import { glow, circ } from '../../../../../shared/zombieBase.js';
import { bolt } from '../../../../../shared/fx.js';

// Arco elétrico entre a origem (0,0) e (params.dx, params.dy). Tremula a cada quadro.
// O padrão exportado é horizontal (dx = 72).
export default defineAsset({
  id: 'electric-arc', kind: 'effect', label: 'Arco elétrico',
  description: 'Descarga serrilhada que liga o Elétrico ao alvo (torreta ou jogador). params.dx/dy definem o destino.',
  cell: [92, 40], origin: [8, 20], duration: 0.5, frames: 8, loop: true,
  draw(ctx, t, p = {}) {
    const dx = p.dx ?? 72, dy = p.dy ?? 0, s = Math.floor(t * 8) * 5 + (p.seed ?? 1);
    bolt(ctx, 0, 0, dx, dy, s, 1.5, '#7fe9ff', 4);
    bolt(ctx, 0, 0, dx, dy, s + 11, 0.8, '#bff6ff', 5.5);
    glow(ctx, 0, 0, 7, '#7fe9ff', 0.7); glow(ctx, dx, dy, 9, '#bff6ff', 0.8); circ(ctx, dx, dy, 1.4, '#ffffff');
  },
});
