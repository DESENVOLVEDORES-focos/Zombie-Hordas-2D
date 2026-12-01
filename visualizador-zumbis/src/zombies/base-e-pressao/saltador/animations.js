import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, D, TAU, seg, lerp, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { targetScene, ring } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import landingDust from './assets/effects/landing-dust.js';

const LEAP = 46; // distância do salto (demonstrativa)

// Animações EXCLUSIVAS do Saltador.
export const animations = {
  idle: idleAnim({ duration: 1.5, sway: 1, description: 'Agachado, balançando os joelhos, pronto para saltar.',
    extra: (t) => ({ sy: 0.94 + Math.sin(t * TAU) * 0.025, sx: 1.04 }) }),
  walk: walkAnim({ duration: 0.8, speed: 30, bob: 1, description: 'Passos curtos e saltitantes.',
    extra: (t) => ({ lift: Math.abs(Math.sin(t * TAU)) * 3, sy: 0.96 }) }),
  attack: attackAnim({ duration: 0.65, windup: 0.25, hit: 0.45, lunge: 6, cam: [9, 0], scene: targetScene(28, 0.45),
    extra: (t) => ({ lift: bump(t, 0.2, 0.6) * 4 }), description: 'Pequeno pulo com golpe de garras.' }),
  hurt: hurtAnim({ knock: 5, twist: 0.3 }),
  death: deathAnim({ stain, fade: 1.4, spin: 0.35, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Salto (special)', loop: false, hold: 0.9, duration: 1.7, zoom: 0.8, cam: [LEAP / 2, 0],
    description: 'Agacha, salta por cima de um obstáculo imaginário e aterrissa. Sombra e poeira são separadas do corpo.',
    pose: (t) => {
      const crouch = smooth(seg(t, 0, 0.25)), air = seg(t, 0.25, 0.75), land = bump(t, 0.75, 0.95);
      const inAir = t > 0.25 && t < 0.75;
      return {
        x: lerp(0, LEAP, smooth(air)), lift: inAir ? 34 * Math.sin(Math.PI * air) : 0, special: inAir ? Math.sin(Math.PI * Math.min(1, air * 1.2)) : 0,
        sy: 1 - 0.16 * crouch * (1 - air > 0 && t < 0.25 ? 1 : 0) - 0.18 * land, sx: 1 + 0.12 * crouch * (t < 0.25 ? 1 : 0) + 0.16 * land,
        charge: crouch, walk: 0, swing: inAir ? 0.5 : 0, mouth: inAir ? 0.8 : 0,
      };
    },
    scene: (t) => ({
      layers: [
        ring(LEAP, 0, 11, '#ffd23a', 0.8, t < 0.75 ? 0.6 : 0, { dash: [2, 2] }),
        A(landingDust, { t: seg(t, 0.25, 0.6), x: -2, z: -1, alpha: t >= 0.25 ? 1 : 0 }),
        A(landingDust, { t: seg(t, 0.74, 1), x: LEAP, z: -1, alpha: t >= 0.74 ? 1 : 0, scale: 1.2 }),
      ],
    }),
  }),
};

export const unavailable = {
  run: 'O Saltador não possui corrida: sua mobilidade é o salto (special).',
};
