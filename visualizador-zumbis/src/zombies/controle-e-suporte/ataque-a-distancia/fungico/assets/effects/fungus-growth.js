import { defineAsset } from '../../../../../../shared/assetBase.js';
import { rng, circ, ell, blob, glow, mix, seg, easeOut, easeOutBack, TAU } from '../../../../../../shared/zombieBase.js';

// Crescimento de fungos no chão: micélio que se espalha e cogumelos que brotam.
// t (ou params.grow) = 0 -> 1. Centro = origem do efeito.
export default defineAsset({
  id: 'fungus-growth', kind: 'effect', label: 'Crescimento fúngico',
  description: 'Micélio radial e cogumelos que brotam em sequência, contaminando o chão.',
  cell: [100, 100], duration: 1.6, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const g = p.grow ?? t, R = rng(23);
    const pts = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, r = (11 + R() * 5) * easeOut(g); return [Math.cos(a) * r, Math.sin(a) * r]; });
    glow(ctx, 0, 0, 44 * easeOut(g), '#6a8f3a', 0.22);
    blob(ctx, pts, 'rgba(58,79,51,0.8)');
    ctx.strokeStyle = 'rgba(226,238,200,0.8)'; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + R() * 0.3, L = (28 + R() * 18) * easeOut(g);
      ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.3) * L * 0.5, Math.sin(a + 0.3) * L * 0.5, Math.cos(a) * L, Math.sin(a) * L); ctx.stroke();
      ctx.lineWidth = 0.5;
      for (const f of [0.5, 0.75]) { const bx = Math.cos(a) * L * f, by = Math.sin(a) * L * f; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.9) * 6 * g, by + Math.sin(a + 0.9) * 6 * g); ctx.stroke(); }
    }
    for (let i = 0; i < 11; i++) {
      const a = R() * TAU, d = 9 + R() * 34, th = 0.15 + (d / 43) * 0.55, k = easeOutBack(seg(g, th, th + 0.25));
      if (k <= 0) continue;
      const r = (2 + R() * 3.2) * k, cap = i % 2 ? '#8a4fa8' : '#3fb6a8', x = Math.cos(a) * d, y = Math.sin(a) * d;
      ell(ctx, x + 0.8, y + 1.2, r * 1.1, r * 0.8, 'rgba(0,0,0,0.25)');
      circ(ctx, x, y, r * 1.1, mix(cap, '#000000', 0.4)); circ(ctx, x, y, r, cap); circ(ctx, x - r * 0.2, y - r * 0.2, r * 0.55, mix(cap, '#ffffff', 0.22));
      circ(ctx, x + r * 0.3, y + r * 0.2, r * 0.16, '#e8e0c8');
    }
  },
});
