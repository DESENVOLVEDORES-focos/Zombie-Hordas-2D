import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, smooth, easeOut, bump } from '../../../../shared/zombieBase.js';
import { targetScene, ally } from '../../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import healAura from './assets/effects/heal-aura.js';
import healSparkle from './assets/effects/heal-sparkle.js';

const R = 58;
const INSIDE = [[30, -26], [40, 20], [-34, -30], [-30, 28]];
const OUTSIDE = [[96, 4]];

// Animações EXCLUSIVAS do Curandeiro.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.5, description: 'Respira calmo; a cruz das costas pulsa levemente.',
    extra: (t) => ({ special: 0.15 + 0.15 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1.1, speed: 22, bob: 0.4, extra: () => ({ special: 0.2 }) }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 3, cam: [8, 0], scene: targetScene(28, 0.5),
    description: 'Estocada com a seringa.' }),
  hurt: hurtAnim({ knock: 3.5 }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Cura em área (special)', loop: false, hold: 1.4, duration: 3.4, zoom: 0.55, cam: [20, 0],
    description: 'Ergue os braços e emite uma aura de cura. Os aliados DENTRO do raio ficam envoltos em brilho verde, as feridas se fecham; o aliado fora do raio não é afetado.',
    pose: (t) => ({ special: smooth(seg(t, 0.08, 0.25)) * (1 - smooth(seg(t, 0.8, 1))), swing: 0.7 * smooth(seg(t, 0.05, 0.2)) * (1 - smooth(seg(t, 0.75, 0.95))), walk: 0 }),
    scene: (t) => {
      const k = seg(t, 0.2, 0.6), layers = [A(healAura, { t: k, params: { r: R * easeOut(k) * (1 + 0.015 * Math.sin(t * 50)), ph: t * TAU * 4 }, z: -4, alpha: t < 0.2 ? 0 : 1 - seg(t, 0.85, 1) })];
      INSIDE.forEach(([x, y], i) => {
        const tA = 0.2 + 0.4 * Math.min(1, Math.hypot(x, y) / R), healed = smooth(seg(t, tA, tA + 0.12));
        layers.push(ally(x, y, { wound: 1 - healed, glow: '#46e08a', glowA: t > tA ? 0.75 * bump(t, tA, tA + 0.55) : 0, angle: Math.PI + i * 0.5, walk: Math.sin(t * 6 + i) * 0.4 }));
        layers.push(A(healSparkle, { x, y, t: seg(t, tA, tA + 0.5), z: 2, alpha: t > tA ? 1 : 0, scale: 1.3 }));
      });
      OUTSIDE.forEach(([x, y]) => layers.push(ally(x, y, { wound: 1, angle: Math.PI, walk: Math.sin(t * 6) * 0.4 })));
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Curandeiro não possui corrida.',
};
