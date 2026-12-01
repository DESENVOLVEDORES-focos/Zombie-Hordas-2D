// =====================================================================
// fx.js — ferramentas de efeitos visuais reutilizáveis (fogo, fumaça, faíscas,
// raios, explosão paramétrica). Cada personagem monta seus próprios assets com elas.
// `ph` = fase em radianos (use t*TAU nos assets para loops perfeitos).
// =====================================================================
import { TAU, rng, circ, glow, rgba, clamp, seg, easeOut, bump } from './zombieBase.js';
import { defineAsset } from './assetBase.js';

/** fogo vista de cima: aglomerado de bolhas tremulantes */
export function fireBlob(ctx, x, y, r, ph = 0, seed = 1, k = 1) {
  const R = rng(seed);
  glow(ctx, x, y, r * 2.4, '#ff7a1a', 0.32 * k);
  for (let i = 0; i < 5; i++) {
    const a = R() * TAU + Math.sin(ph + i) * 0.6, d = r * (0.2 + R() * 0.6);
    const f = 0.78 + 0.22 * Math.sin(ph * 2 + i * 2.1);
    circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.5 + R() * 0.35) * f * k, i % 2 ? '#ff6a14' : '#ff8f1f');
  }
  circ(ctx, x, y, r * 0.55 * (0.82 + 0.18 * Math.sin(ph * 3)) * k, '#ffcf5a');
  circ(ctx, x, y, r * 0.28 * k, '#fff2b0');
}

/** fumaça densa e opaca (núcleo sólido) */
export function smokeBlob(ctx, x, y, r, color = '#26262b', a = 0.95) { glow(ctx, x, y, r, color, a, r * 0.55); }

/** faíscas radiais */
export function sparks(ctx, x, y, t, n = 8, len = 8, color = '#ffe28a', seed = 3, w = 1) {
  const R = rng(seed), k = easeOut(t);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.lineWidth = w;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d0 = len * 0.25 * k, d1 = len * (0.5 + R() * 0.5) * k;
    ctx.globalAlpha *= 1;
    ctx.save(); ctx.globalAlpha = 1 - t;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); ctx.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** raio serrilhado entre dois pontos */
export function bolt(ctx, x1, y1, x2, y2, seed = 1, w = 1.6, color = '#7fe9ff', jag = 3.2, glowColor = '#2fb8ff') {
  const R = rng(seed), n = 9, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const pts = [[x1, y1]];
  for (let i = 1; i < n; i++) { const o = (R() - 0.5) * 2 * jag * (i % 2 ? 1 : 0.6); pts.push([x1 + dx * (i / n) + nx * o, y1 + dy * (i / n) + ny * o]); }
  pts.push([x2, y2]);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [lw, c, al] of [[w * 3.6, glowColor, 0.28], [w * 1.6, glowColor, 0.7], [w * 0.7, '#ffffff', 1]]) {
    ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.globalAlpha *= al;
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.globalAlpha /= al;
  }
  ctx.restore();
}

/**
 * Explosão paramétrica (asset). Estágios: clarão, bola de fogo/gás, onda de choque,
 * estilhaços, fumaça e marca no chão (que permanece no último quadro).
 */
export function makeExplosion(o) {
  const r0 = o.radius ?? 44, seed = o.seed ?? 5, c = o.colors;
  const size = Math.ceil(r0 * 2 + 20);
  return defineAsset({
    id: o.id, kind: 'effect', label: o.label, description: o.description ?? '',
    cell: [size, size], duration: o.duration ?? 0.9, frames: 10, loop: false,
    draw(ctx, t) {
      const R = rng(seed);
      const sc = easeOut(seg(t, 0.1, 0.6));
      ctx.fillStyle = rgba(c.scorch, 0.5 * sc); ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.46 * sc, r0 * 0.4 * sc, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 6; i++) { // fumaça subindo
        const a = R() * TAU, d = r0 * (0.1 + R() * 0.4), k = seg(t, 0.2, 1);
        if (k > 0) glow(ctx, Math.cos(a) * d * (0.5 + k), Math.sin(a) * d * (0.5 + k), r0 * (0.18 + 0.2 * k), c.smoke, 0.6 * bump(k, 0, 1) + 0.05, r0 * 0.05);
      }
      const sw = easeOut(seg(t, 0.04, 0.7));
      if (sw > 0 && sw < 1) { ctx.strokeStyle = rgba(c.ring, 0.85 * (1 - sw)); ctx.lineWidth = 1 + 5 * (1 - sw); ctx.beginPath(); ctx.arc(0, 0, r0 * sw, 0, TAU); ctx.stroke(); }
      const fb = seg(t, 0, 0.6);
      if (fb < 1) {
        const size2 = r0 * 0.6 * easeOut(fb), al = 1 - seg(t, 0.35, 0.62);
        ctx.save(); ctx.globalAlpha *= al;
        for (let i = 0; i < 10; i++) {
          const a = R() * TAU, d = size2 * (0.25 + R() * 0.75);
          circ(ctx, Math.cos(a) * d, Math.sin(a) * d, size2 * (0.35 + R() * 0.3), c.outer);
        }
        for (let i = 0; i < 7; i++) { const a = R() * TAU, d = size2 * R() * 0.55; circ(ctx, Math.cos(a) * d, Math.sin(a) * d, size2 * 0.4, c.mid); }
        circ(ctx, 0, 0, size2 * 0.42, c.core);
        ctx.restore();
      }
      for (let i = 0; i < (o.chunks ?? 12); i++) { // estilhaços / respingos
        const a = R() * TAU, sp = r0 * (0.45 + R() * 0.6), d = sp * easeOut(seg(t, 0.03, 0.85)), sz = 1.2 + R() * 2.2;
        ctx.save(); ctx.globalAlpha *= 1 - seg(t, 0.6, 1); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a + t * 6);
        if (o.goo) circ(ctx, 0, 0, sz, i % 2 ? c.chunk : c.mid); else { ctx.fillStyle = c.chunk; ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); }
        ctx.restore();
      }
      const fl = 1 - seg(t, 0, 0.22);
      if (fl > 0) glow(ctx, 0, 0, r0 * 0.9, '#ffffff', fl);
    },
  });
}
