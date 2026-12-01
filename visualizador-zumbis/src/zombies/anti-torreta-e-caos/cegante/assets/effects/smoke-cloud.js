import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut } from '../../../../../shared/zombieBase.js';
import { smokeBlob } from '../../../../../shared/fx.js';

// Nuvem DENSA de fumaça escura do Cegante. Núcleo praticamente opaco: oculta tudo que
// estiver atrás dela. params.r = raio atual (padrão 34 * crescimento via t).
export default defineAsset({
  id: 'smoke-cloud', kind: 'effect', label: 'Nuvem de fumaça densa',
  description: 'Fumaça preta e opaca que cobre visualmente os zumbis que passam por trás. params.r controla o raio.',
  cell: [120, 120], duration: 1.6, frames: 10, loop: true,
  draw(ctx, t, p = {}) {
    const r = p.r ?? 34, ph = t * TAU, R = rng(44);
    smokeBlob(ctx, 0, 0, r * 1.05, '#1b1c20', 0.99);
    for (let i = 0; i < 16; i++) {
      const a = R() * TAU, d = r * (0.25 + R() * 0.62), sz = r * (0.3 + R() * 0.26), wob = Math.sin(ph + i * 1.7) * r * 0.05;
      smokeBlob(ctx, Math.cos(a) * d + wob, Math.sin(a) * d + Math.cos(ph + i) * r * 0.04, sz, i % 3 ? '#222328' : '#2e3036', 0.97);
    }
    for (let i = 0; i < 5; i++) { const a = R() * TAU; smokeBlob(ctx, Math.cos(a + ph * 0.1) * r * 0.5, Math.sin(a + ph * 0.1) * r * 0.5, r * 0.28, '#3b3d44', 0.55); }  // volume claro
  },
});
