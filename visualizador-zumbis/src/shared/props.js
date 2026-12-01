// =====================================================================
// props.js — elementos demonstrativos de cena (alvo, torreta, jogador, aliados).
// Não são personagens do jogo e não possuem comportamento algum.
// Os aliados reutilizam o desenho do Zumbi Comum apenas como figurantes.
// =====================================================================
import { drawCommon } from '../zombies/base-e-pressao/comum/draw.js';
import { palette as comumPalette } from '../zombies/base-e-pressao/comum/palette.js';
import { D, makePose, ell, circ, rrect, glow, mix, bump, TAU, line } from './zombieBase.js';

export function drawTarget(ctx, o = {}) {
  ctx.save(); ctx.translate(o.shakeX ?? 0, o.shakeY ?? 0);
  ell(ctx, 1, 2, 8.5, 6.5, 'rgba(0,0,0,0.3)');
  const f = o.flash > 0;
  circ(ctx, 0, 0, 7, f ? '#ffffff' : '#a58d68');
  circ(ctx, 0, 0, 5.2, f ? '#ffffff' : '#d9d2c0');
  circ(ctx, 0, 0, 3.4, f ? '#ffffff' : '#b3342f');
  circ(ctx, 0, 0, 1.4, f ? '#ffffff' : '#d9d2c0');
  ctx.restore();
}
export const target = (x, y = 0, o = {}) => D((ctx) => drawTarget(ctx, o), { x, y, z: o.z ?? -1, alpha: o.alpha ?? 1 });
/** cena de ataque padrão: alvo à frente piscando no momento do golpe */
export const targetScene = (x, hit = 0.5, extra) => (t, p) => ({
  layers: [target(x, 0, { flash: bump(t, hit, hit + 0.22), shakeX: 1.4 * bump(t, hit, hit + 0.3) }), ...(extra ? extra(t, p) : [])],
});

export function drawTurret(ctx, o = {}) {
  const aim = o.aim ?? Math.PI, off = o.disabled ?? 0;
  ell(ctx, 1, 2, 10, 8, 'rgba(0,0,0,0.3)');
  circ(ctx, 0, 0, 8.5, o.flash > 0 ? '#ffffff' : '#3b4350');
  circ(ctx, 0, 0, 6.4, o.flash > 0 ? '#e8f4ff' : mix('#566274', '#262a31', off));
  ctx.save(); ctx.rotate(aim);
  rrect(ctx, 2, -2, 13, 4, 1, mix('#2a2f38', '#15171c', off));
  rrect(ctx, 13, -2.7, 3.5, 5.4, 1, '#1b1f26');
  ctx.restore();
  circ(ctx, 0, 0, 3.4, mix('#6f7d92', '#2a2d33', off));
  circ(ctx, -3, -3, 1.2, off > 0.5 ? '#3a2a2a' : '#5dff8c');
  if (off > 0.5) {
    for (let i = 0; i < 3; i++) {
      const k = ((o.time ?? 0) * 0.6 + i / 3) % 1;
      circ(ctx, Math.sin(i * 2 + k * 3) * 2, -4 - k * 10, 2 + k * 2.5, `rgba(60,60,60,${0.5 * (1 - k)})`);
    }
  }
}
export const turret = (x, y, o = {}) => D((ctx) => drawTurret(ctx, o), { x, y, z: o.z ?? 0 });

export function drawPlayer(ctx, o = {}) {
  const aim = o.aim ?? Math.PI, f = o.flash > 0;
  ell(ctx, 1, 2, 8, 7, 'rgba(0,0,0,0.3)');
  ctx.save(); ctx.rotate(aim);
  line(ctx, 0, -5, 9, -1.5, 2.6, f ? '#fff' : '#d9b38c');
  line(ctx, 0, 5, 9, 1.5, 2.6, f ? '#fff' : '#d9b38c');
  rrect(ctx, 6, -1.6, 9, 3.2, 1, '#22262c');
  ell(ctx, 0, 0, 4.6, 7.5, f ? '#ffffff' : '#2f5d9e');
  circ(ctx, 1, 0, 4.3, f ? '#ffffff' : '#d9b38c');
  ctx.fillStyle = f ? '#ddd' : '#3a2a1a'; ctx.beginPath(); ctx.arc(0.5, 0, 4.4, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  ctx.restore();
  if (o.stun > 0) {
    for (let i = 0; i < 3; i++) {
      const a = (o.time ?? 0) * 6 + (i / 3) * TAU;
      circ(ctx, Math.cos(a) * 7, Math.sin(a) * 7 - 3, 1.3, '#ffe86a');
    }
  }
}
export const player = (x, y, o = {}) => D((ctx) => drawPlayer(ctx, o), { x, y, z: o.z ?? 0 });

/** troca cores do Zumbi Comum (usado para cura / fúria dos aliados) */
export const tintPalette = (color, k, extra = {}) => ({
  ...comumPalette, skin: mix(comumPalette.skin, color, k), cloth: mix(comumPalette.cloth, color, k * 0.8), ...extra,
});

/** figurante: Zumbi Comum desenhado como aliado */
export function ally(x, y, o = {}) {
  return D((ctx) => {
    if (o.glow) glow(ctx, 0, 0, o.glowR ?? 24, o.glow, o.glowA ?? 0.5);
    drawCommon(ctx, makePose({ angle: o.angle ?? Math.PI, walk: o.walk ?? 0, swing: o.swing ?? 0, spawnT: o.spawnT ?? 1 }), o.pal ?? comumPalette);
    if (o.wound > 0) {
      for (let i = 0; i < 4; i++) circ(ctx, Math.cos(i * 1.9) * 6, Math.sin(i * 2.3) * 8, 1.1 + (i % 2) * 0.5, `rgba(150,25,25,${0.85 * o.wound})`);
    }
    if (o.after) o.after(ctx);
  }, { x, y, z: o.z ?? 0, alpha: o.alpha ?? 1, angle: 0 });
}

export const ring = (x, y, r, color, w = 1, a = 1, o = {}) => D((ctx) => {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.globalAlpha *= a;
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.arc(0, 0, Math.max(0.1, r), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
}, { x, y, z: o.z ?? -3 });
