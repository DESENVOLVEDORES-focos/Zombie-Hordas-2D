// =====================================================================
// zombieBase.js — ferramentas compartilhadas (matemática, desenho, poses,
// fábricas de animação). NÃO contém o desenho de nenhum zumbi específico.
// Convenção: no espaço local do personagem, a direção "para a frente" é +X.
// Unidades: unidades do mundo (o zumbi comum ocupa ~32 x 32).
// =====================================================================

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** progresso de t dentro do intervalo [a,b] (0..1) */
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t) => Math.pow(clamp(t), 3);
export const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1, x = clamp(t); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
/** 0 -> 1 -> 0 dentro do intervalo [a,b] */
export const bump = (t, a = 0, b = 1) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * seg(t, a, b)));

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- cores
export function hex(c) { const n = parseInt(c.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgba(c, a = 1) { if (c[0] !== '#') return c; const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
export function mix(a, b, k) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join('');
}
/** cor de "flash de dano": branco, como no zumbi comum */
export const fl = (z, c, f = '#f2f2f2') => (z.hitFlash > 0 ? f : c);

// ------------------------------------------------------ primitivas de desenho
export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.fill();
}
export function circ(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill();
}
export function line(ctx, x1, y1, x2, y2, w, color, cap = 'round') {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = cap;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function poly(ctx, pts, fill, stroke, lw = 1) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
export function rrect(ctx, x, y, w, h, r, fill, stroke, lw = 1) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y); ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
/** membro de 2 segmentos (ombro -> mão) com cotovelo deslocado por `bend` */
export function limb(ctx, sx, sy, ex, ey, bend, w, color) {
  const dx = ex - sx, dy = ey - sy, l = Math.hypot(dx, dy) || 1;
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + ex) / 2 - (dy / l) * bend, (sy + ey) / 2 + (dx / l) * bend, ex, ey);
  ctx.stroke();
}
/** brilho radial suave */
export function glow(ctx, x, y, r, color, a = 1, inner = 0) {
  const g = ctx.createRadialGradient(x, y, inner, x, y, Math.max(r, inner + 0.01));
  g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
/** blob orgânico suave a partir de pontos */
export function blob(ctx, pts, fill) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

// ------------------------------------------------------------- pose / corpo
/**
 * Pose padrão. Campos extras são livres; cada draw.js lê os que usa.
 *  x,y,angle  posição/rotação do mundo   | fx,fy deslocamento local (avanço, recuo)
 *  walk       fase de caminhada (rad)    | swing 0..1 alcance do ataque
 *  breath,bob respiração / balanço       | lean inclinação para a frente 0..1
 *  lift       altura (salto)             | mouth 0..1 boca aberta
 *  special    0..1 progresso da habilidade | charge 0..1 carga/tensão
 *  hitFlash   flash de dano              | alive,deathT,fade,spawnT como no comum
 */
export function makePose(o = {}) {
  return {
    x: 0, y: 0, angle: 0, fx: 0, fy: 0, kx: 0, ky: 0, sx: 1, sy: 1,
    walk: 0, swing: 0, breath: 0, bob: 0, lean: 0, lift: 0, mouth: 0, special: 0, charge: 0, armor: 1,
    hitFlash: 0, alive: true, deathT: 0, fade: 1.4, spawnT: 1, time: 0, hidden: false, ...o,
  };
}

/**
 * Prepara o contexto para desenhar o corpo: translação, fade de spawn/morte,
 * sombra (fixa no chão), altura, rotação e escala. Retorna null se invisível.
 * Sempre termine com endBody(ctx).
 */
export function beginBody(ctx, z, o = {}) {
  ctx.save();
  ctx.translate(z.x, z.y);
  if (z.hidden) { ctx.restore(); return null; }
  const dead = !z.alive;
  let alpha = 1;
  if (dead) alpha = Math.max(0, 1 - z.deathT / z.fade);
  else if (z.spawnT < 1) { alpha = z.spawnT; ctx.translate(0, (1 - z.spawnT) * 8); }
  if (alpha <= 0) { ctx.restore(); return null; }
  ctx.globalAlpha *= alpha;
  const sh = o.shadow || [1, 3, 12, 10];
  const lf = clamp(z.lift / 60);
  ctx.fillStyle = `rgba(0,0,0,${0.33 * (1 - lf * 0.5)})`;
  ctx.beginPath();
  ctx.ellipse(sh[0] + z.kx, sh[1] + z.ky, sh[2] * (1 - lf * 0.35), sh[3] * (1 - lf * 0.35), 0, 0, TAU);
  ctx.fill();
  ctx.translate(z.kx, z.ky - z.lift * 0.45);
  ctx.rotate(z.angle + (dead ? Math.min(1, z.deathT * 4) * (o.tilt ?? 0.6) : 0));
  ctx.translate(z.fx, z.fy);
  if (dead) ctx.scale(1 + z.deathT * 0.15, 1 - Math.min(0.35, z.deathT * 0.8));
  ctx.scale(z.sx * (1 + lf * 0.3), z.sy * (1 + lf * 0.3));
  return { dead, flash: z.hitFlash > 0 };
}
export function endBody(ctx) { ctx.restore(); }

// --------------------------------------------------- poses de animação padrão
export const idlePose = (t, o = {}) => ({ walk: Math.sin(t * TAU) * (o.sway ?? 0.6), breath: Math.sin(t * TAU), swing: 0 });
export const walkPose = (t, o = {}) => {
  const ph = t * TAU * (o.cycles ?? 1);
  return { walk: ph, breath: Math.sin(ph * 2), bob: Math.sin(ph * 2) * (o.bob ?? 0.5), lean: o.lean ?? 0 };
};
/** ataque: preparação -> golpe -> recuperação */
export const strikePose = (t, o = {}) => {
  const w = o.windup ?? 0.3, h = o.hit ?? 0.5, back = o.back ?? 0.3, lunge = o.lunge ?? 3;
  const s = seg(t, w, h), r = seg(t, h, 1);
  const swing = t < w ? -back * smooth(t / w) : t < h ? lerp(-back, 1, easeOut(s)) : lerp(1, 0, smooth(r));
  const fx = t < w ? -lunge * 0.4 * smooth(t / w) : t < h ? lerp(-lunge * 0.4, lunge, easeOut(s)) : lerp(lunge, 0, smooth(r));
  return { swing, fx, walk: 0, mouth: bump(t, w, 1) * (o.mouth ?? 0.6) };
};
export const hurtPose = (t, o = {}) => ({
  hitFlash: t < 0.14 || (t > 0.24 && t < 0.38) ? 1 : 0,
  fx: -(o.knock ?? 4) * Math.sin(Math.PI * seg(t, 0, 0.75)),
  angle: (o.twist ?? 0.22) * Math.sin(Math.PI * seg(t, 0, 0.8)),
  sx: 1 - 0.1 * bump(t, 0, 0.5), sy: 1 + 0.08 * bump(t, 0, 0.5), swing: 0, walk: 0,
});
export const deathPose = (t, o = {}) => {
  const fade = o.fade ?? 1.4;
  return { alive: false, deathT: t * fade, fade, angle: (o.spin ?? 0) * smooth(t) };
};

// ------------------------------------------------------- camadas de cena
/** camada de asset (efeito/projétil/criatura) */
export const A = (asset, o = {}) => ({ kind: 'asset', asset, anim: undefined, t: 0, x: 0, y: 0, angle: 0, scale: 1, alpha: 1, z: 0, space: 'world', params: undefined, ...o });
/** camada de desenho livre (props, mira, etc.) */
export const D = (fn, o = {}) => ({ kind: 'draw', fn, x: 0, y: 0, angle: 0, scale: 1, alpha: 1, z: 0, space: 'world', ...o });

// ---------------------------------------------------- fábricas de animação
export const ANIM_LABELS = {
  idle: 'Parada (idle)', walk: 'Andar (walk)', run: 'Correr (run)', attack: 'Ataque (attack)',
  hurt: 'Dano (hurt)', death: 'Morte (death)', special: 'Especial (special)',
};
export const STD_ANIMS = ['idle', 'walk', 'run', 'attack', 'hurt', 'death', 'special'];

export function makeAnim(s) {
  const duration = s.duration ?? 1;
  const inner = s.pose || (() => ({}));
  return {
    frames: 8, loop: true, hold: s.loop === false ? 0.7 : 0, speed: 0, zoom: 1, cam: [0, 0], scene: null, description: '',
    ...s, duration, label: s.label ?? ANIM_LABELS[s.id] ?? s.id,
    pose: (t) => ({ time: t * duration, ...inner(t) }),
  };
}
const withExtra = (o, base) => (t) => ({ ...base(t), ...(o.extra ? o.extra(t) : {}) });

export const idleAnim = (o = {}) => makeAnim({
  id: 'idle', duration: o.duration ?? 1.8, description: o.description ?? 'Respiração e balanço leve, parado no lugar.',
  pose: withExtra(o, (t) => idlePose(t, o)), scene: o.scene, zoom: o.zoom ?? 1, cam: o.cam ?? [0, 0],
});
export const walkAnim = (o = {}) => makeAnim({
  id: 'walk', duration: o.duration ?? 1, speed: o.speed ?? 24, description: o.description ?? 'Ciclo de caminhada em loop.',
  pose: withExtra(o, (t) => walkPose(t, o)), scene: o.scene, zoom: o.zoom ?? 1, cam: o.cam ?? [0, 0],
});
export const runAnim = (o = {}) => makeAnim({
  id: 'run', duration: o.duration ?? 0.6, speed: o.speed ?? 80, description: o.description ?? 'Ciclo de corrida em loop.',
  pose: withExtra(o, (t) => walkPose(t, { cycles: 1, ...o })), scene: o.scene, zoom: o.zoom ?? 1, cam: o.cam ?? [0, 0],
});
/** ataque corpo a corpo genérico: `target` = x do alvo demonstrativo */
export const attackAnim = (o = {}) => makeAnim({
  id: 'attack', loop: false, hold: 0.5, duration: o.duration ?? 0.8, description: o.description ?? 'Golpe corpo a corpo (apenas visual).',
  pose: withExtra(o, (t) => strikePose(t, o)), zoom: o.zoom ?? 1, cam: o.cam ?? [o.target ? o.target / 3 : 0, 0],
  scene: o.scene, label: o.label,
});
export const hurtAnim = (o = {}) => makeAnim({
  id: 'hurt', loop: false, hold: 0.5, duration: o.duration ?? 0.5, description: o.description ?? 'Reação ao receber um golpe: flash branco e recuo.',
  pose: withExtra(o, (t) => hurtPose(t, o)), scene: o.scene, zoom: o.zoom ?? 1, cam: o.cam ?? [0, 0],
});
/** morte: o corpo some e a mancha de sangue (asset separado) permanece */
export const deathAnim = (o = {}) => makeAnim({
  id: 'death', loop: false, hold: 1.6, duration: o.fade ?? 1.4, description: o.description ?? 'Colapso e fade do corpo; a mancha de sangue (asset separado) permanece no chão.',
  pose: withExtra(o, (t) => deathPose(t, o)), zoom: o.zoom ?? 1, cam: o.cam ?? [0, 0],
  scene: (t, p) => ({
    layers: [A(o.stain, { t: seg(t, o.stainAt ?? 0.1, (o.stainAt ?? 0.1) + 0.5), x: o.stainX ?? 0, y: o.stainY ?? 0, z: -5 }), ...(o.layers ? o.layers(t, p) : [])],
  }),
});
