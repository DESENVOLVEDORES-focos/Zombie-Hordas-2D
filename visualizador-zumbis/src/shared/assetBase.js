// =====================================================================
// assetBase.js — define assets independentes (projéteis, criaturas, efeitos)
// Cada asset: { id, kind, cell:[w,h] (unid. do mundo), origin:[x,y],
//   animations:{ nome:{ duration, frames, loop, draw(ctx,t,params) } } }
// draw() desenha com o ponto de origem em (0,0). t = 0..1 (progresso/fase).
// =====================================================================
import { TAU, clamp, easeOut, rng, blob } from './zombieBase.js';

export function defineAsset(s) {
  const cell = Array.isArray(s.cell) ? s.cell : [s.cell ?? 32, s.cell ?? 32];
  const origin = s.origin ?? [cell[0] / 2, cell[1] / 2];
  const animations = s.animations ?? {
    main: { label: s.label, duration: s.duration ?? 1, frames: s.frames ?? 8, loop: s.loop ?? true, draw: s.draw },
  };
  for (const [k, a] of Object.entries(animations)) {
    a.label ??= k; a.frames ??= 8; a.loop ??= true; a.duration ??= 1;
  }
  return {
    id: s.id, kind: s.kind, label: s.label, description: s.description ?? '',
    cell, origin, animations, defaultAnim: s.defaultAnim ?? Object.keys(animations)[0],
  };
}

/**
 * Mancha de sangue: asset separado do corpo, cada zumbi tem a sua (semente,
 * tamanho, cor e forma próprios). t: 0 -> 1 espalha; o quadro final é a mancha fixa.
 */
export function makeBloodStain(o) {
  const size = o.size ?? 14, seed = o.seed ?? 1, color = o.color ?? '#6e0f12', dark = o.dark ?? '#3d0709';
  const stretch = o.stretch ?? 1, drops = o.drops ?? 7, n = 12;
  return defineAsset({
    id: o.id ?? 'blood-stain', kind: 'effect', label: o.label ?? 'Mancha de sangue',
    description: 'Mancha deixada no chão após a morte. Independente do corpo: permanece depois que ele desaparece.',
    cell: [Math.ceil(size * 4), Math.ceil(size * 4)], duration: 0.9, frames: 6, loop: false,
    draw(ctx, t) {
      const k = easeOut(t), r = rng(seed);
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU, rad = size * (0.6 + r() * 0.45) * k;
        return [Math.cos(a) * rad * stretch, Math.sin(a) * rad];
      });
      ctx.globalAlpha *= 0.95;
      blob(ctx, pts, color);
      blob(ctx, pts.map(([x, y]) => [x * 0.58, y * 0.58]), dark);
      ctx.fillStyle = 'rgba(255,160,150,0.22)';
      ctx.beginPath(); ctx.ellipse(-size * 0.2 * k, -size * 0.25 * k, size * 0.22 * k, size * 0.1 * k, -0.5, 0, TAU); ctx.fill();
      for (let i = 0; i < drops; i++) {
        const a = r() * TAU, d = size * (0.95 + r() * 0.9) * k, rad = (0.7 + r() * 1.7) * (size / 12) * clamp(k * 1.5);
        ctx.fillStyle = r() > 0.4 ? color : dark;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * d * stretch, Math.sin(a) * d, rad * 1.3, rad, a, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = color; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = r() * TAU, l = size * (0.9 + r() * 0.8) * k;
        ctx.lineWidth = Math.max(0.5, (size / 14) * (1.6 - i * 0.4));
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * size * 0.5 * k, Math.sin(a) * size * 0.5 * k);
        ctx.lineTo(Math.cos(a) * l * stretch, Math.sin(a) * l); ctx.stroke();
      }
    },
  });
}
