import { idleAnim, walkAnim, runAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, D, TAU, seg, lerp, smooth, bump } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import dustTrail from './assets/effects/dust-trail.js';
import impactBurst from './assets/effects/impact-burst.js';

const DASH = 62, WALL_REL = 20;

// ---- fases da investida (funções puras reutilizadas pelas 3 animações e pelo special) ----
const prepPose = (u) => ({ lean: smooth(seg(u, 0, 0.7)), charge: smooth(seg(u, 0.15, 1)), fx: -4 * smooth(seg(u, 0, 0.6)), sy: 1 - 0.07 * smooth(seg(u, 0, 0.6)),
  walk: Math.sin(u * TAU * 3) * 1.4, kx: Math.sin(u * 130) * 0.7 * smooth(seg(u, 0.3, 1)) });
const dashX = (u) => DASH * Math.pow(u, 1.5);
const dashPose = (u) => ({ x: dashX(u), lean: 1, charge: 1, walk: u * TAU * 9 });
const impactPose = (u) => ({ lean: 1 - 0.6 * smooth(seg(u, 0.3, 1)), charge: 1 - smooth(seg(u, 0, 0.6)), sy: 1 - 0.12 * bump(u, 0.05, 0.45), sx: 1 + 0.1 * bump(u, 0.05, 0.45),
  fx: u < 0.12 ? lerp(0, 7, u / 0.12) : lerp(7, 0, smooth(seg(u, 0.12, 0.8))), hitFlash: u < 0.1 ? 1 : 0, walk: 0 });

const wall = (crack, x) => D((ctx) => {
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-3, -26, 12, 54);
  ctx.fillStyle = '#8c8e8c'; ctx.fillRect(-5, -28, 10, 56);
  ctx.fillStyle = '#a6a8a4'; ctx.fillRect(-5, -28, 3, 56);
  ctx.fillStyle = '#d9c43a'; for (let y = -28; y < 28; y += 14) ctx.fillRect(1, y, 4, 7);
  ctx.strokeStyle = '#2a2a28'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
  for (const [a, L] of [[-0.3, 20], [0.4, 24], [1.6, 14], [-1.5, 15], [2.3, 10]]) { ctx.beginPath(); ctx.moveTo(-5, 0); for (let s = 1; s <= 4; s++) { const d = L * crack * s / 4; ctx.lineTo(-5 + Math.abs(Math.cos(a)) * d * 0.5, Math.sin(a) * d + (s % 2 ? 1.5 : -1.5) * crack); } ctx.stroke(); }
}, { x, y: 0, z: -2 });

const dashDust = (u, ox) => Array.from({ length: 7 }, (_, i) => {
  const ui = u - i * 0.07; if (ui < 0) return null;
  return A(dustTrail, { x: ox + dashX(ui) - 11, y: i % 2 ? 4 : -4, t: seg(i * 0.07, 0, 0.45), z: -1, scale: 1.2 });
});
const prepScene = (u, ox) => [
  D((ctx) => { ctx.strokeStyle = 'rgba(40,30,20,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; for (const y of [-6, 6]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-6 - k * 2.4, y + k - 1); ctx.lineTo(-6 - k * 2.4 - 8 * smooth(seg(u, 0.1, 0.7)), y + k - 1); ctx.stroke(); } }, { x: ox, z: -3 }),
  A(dustTrail, { x: ox - 8, y: -7, t: (u * 3) % 1, z: -1, alpha: smooth(seg(u, 0.25, 0.45)), scale: 0.7 }),
  A(dustTrail, { x: ox - 8, y: 7, t: (u * 3 + 0.5) % 1, z: -1, alpha: smooth(seg(u, 0.25, 0.45)), scale: 0.7 }),
];
const impactScene = (u, wallX) => [
  wall(seg(u, 0.08, 0.5), wallX),
  A(impactBurst, { x: wallX - 3, t: seg(u, 0.05, 0.7), z: 2, alpha: u >= 0.05 ? 1 : 0, scale: 1.3 }),
];

// Animações EXCLUSIVAS do Carregador (inclui corrida e as três fases da investida).
export const animations = {
  idle: idleAnim({ duration: 1.6, sway: 0.4, description: 'Bufa e balança a cabeça como um touro.',
    extra: (t) => ({ lean: 0.15 + 0.1 * Math.sin(t * TAU), charge: 0.2 }) }),
  walk: walkAnim({ duration: 1.1, speed: 20, bob: 0.8, lean: 0.25 }),
  run: runAnim({ duration: 0.5, speed: 150, bob: 1.2, lean: 1, cam: [-4, 0], description: 'Corrida de touro: inclinação total, braços algemados jogados para trás, poeira atrás.',
    extra: () => ({ charge: 0.8 }),
    scene: (t) => ({ layers: [A(dustTrail, { x: -12, y: 5, t: (t * 2) % 1, space: 'body', z: -1 }), A(dustTrail, { x: -16, y: -5, t: (t * 2 + 0.5) % 1, space: 'body', z: -1 })] }) }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 7, back: 0.3, cam: [14, 0], scene: targetScene(34, 0.5),
    extra: () => ({ lean: 0.7, charge: 0.6 }), description: 'Cabeçada curta com o capacete-aríete.' }),
  hurt: hurtAnim({ knock: 4, twist: 0.2, extra: () => ({ lean: 0.2 }) }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.3, stainAt: 0.1, stainX: 6 }),
  'charge-prep': makeAnim({ id: 'charge-prep', label: 'Investida 1/3 — Preparação', loop: false, hold: 0.6, duration: 1.1, zoom: 0.9,
    description: 'Encolhe, raspa o chão com os pés, olhos em brasa e corpo tremendo antes de disparar.',
    pose: prepPose, scene: (t) => ({ layers: prepScene(t, 0) }) }),
  'charge-dash': makeAnim({ id: 'charge-dash', label: 'Investida 2/3 — Arrancada', loop: false, hold: 0.6, duration: 0.9, zoom: 0.7, cam: [30, 0],
    description: 'Arranca em aceleração crescente, deixando um rastro de poeira.',
    pose: dashPose, scene: (t) => ({ layers: dashDust(t, 0) }) }),
  'charge-impact': makeAnim({ id: 'charge-impact', label: 'Investida 3/3 — Impacto', loop: false, hold: 0.8, duration: 1.0, zoom: 0.9, cam: [10, 0],
    description: 'Bate de cabeça numa barreira: clarão, onda de choque, rachaduras e fragmentos; o corpo amassa e recua.',
    pose: impactPose, scene: (t) => ({ layers: impactScene(t, WALL_REL) }) }),
  special: makeAnim({
    id: 'special', label: 'Investida completa (special)', loop: false, hold: 1.2, duration: 3.0, zoom: 0.62, cam: [10, 0],
    description: 'Sequência inteira: preparação → arrancada → impacto contra a barreira.',
    pose: (t) => {
      if (t < 0.3) return { ...prepPose(seg(t, 0, 0.3)), x: -44 };
      if (t < 0.62) { const p = dashPose(seg(t, 0.3, 0.62)); return { ...p, x: -44 + p.x }; }
      return { ...impactPose(seg(t, 0.62, 1)), x: -44 + DASH };
    },
    scene: (t) => {
      if (t < 0.3) return { layers: [wall(0, 38), ...prepScene(seg(t, 0, 0.3), -44)] };
      if (t < 0.62) return { layers: [wall(0, 38), ...dashDust(seg(t, 0.3, 0.62), -44)] };
      return { layers: [...impactScene(seg(t, 0.62, 1), 38), ...dashDust(1, -44).map((l, i) => (l ? { ...l, alpha: 1 - seg(t, 0.62, 0.8) } : null))] };
    },
  }),
};

export const unavailable = {};
