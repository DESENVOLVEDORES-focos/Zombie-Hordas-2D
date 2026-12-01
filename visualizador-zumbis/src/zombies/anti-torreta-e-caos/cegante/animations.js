import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { targetScene, ally } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import smokeCloud from './assets/effects/smoke-cloud.js';

// três nuvens densas na frente; três zumbis passam por trás delas (e somem na fumaça)
const CLOUDS = [{ x: 30, y: -14, r: 24 }, { x: 52, y: 12, r: 26 }, { x: 22, y: 30, r: 22 }];
const WALKERS = [{ y: -14, s: 0 }, { y: 12, s: 0.07 }, { y: 30, s: 0.14 }];

// Animações EXCLUSIVAS do Cegante.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.4, description: 'Parado, o tanque solta fumaça continuamente.' }),
  walk: walkAnim({ duration: 1.1, speed: 22, bob: 0.4, extra: () => ({ special: 0.2 }) }),
  attack: attackAnim({
    duration: 0.8, windup: 0.3, hit: 0.5, lunge: 2, cam: [12, 0], zoom: 0.9,
    description: 'Sopra uma baforada de fumaça densa na cara do alvo (mesma nuvem, escala menor).',
    extra: () => ({ special: 0.6 }),
    scene: targetScene(30, 0.5, (t) => [A(smokeCloud, { t: (t * 2) % 1, x: lerp(16, 34, seg(t, 0.4, 0.8)), params: { r: 3 + 11 * smooth(seg(t, 0.4, 0.8)) }, alpha: t > 0.4 ? 1 - seg(t, 0.85, 1) : 0, z: 3 })]),
  }),
  hurt: hurtAnim({ knock: 3.5, extra: () => ({ special: 0.7 }) }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1,
    layers: (t) => [A(smokeCloud, { t, params: { r: 6 + 12 * smooth(seg(t, 0, 0.8)) }, alpha: 1 - seg(t, 0.7, 1), z: 3 })] }),
  special: makeAnim({
    id: 'special', label: 'Nuvens de fumaça (special)', loop: false, hold: 1.4, duration: 5.0, zoom: 0.62, cam: [30, 8],
    description: 'Libera nuvens densas de fumaça escura. Zumbis que passam atrás delas ficam completamente ocultos enquanto atravessam e reaparecem do outro lado.',
    pose: (t) => ({ special: smooth(seg(t, 0, 0.15)) * (1 - smooth(seg(t, 0.5, 0.7))), mouth: 0, walk: 0, swing: 0.3 * bump(t, 0.05, 0.3) }),
    scene: (t) => {
      const layers = [];
      CLOUDS.forEach((c, i) => {
        const g = easeOut(seg(t, 0.08 + i * 0.05, 0.38 + i * 0.05)), fade = 1 - seg(t, 0.9, 1);
        layers.push(A(smokeCloud, { t: (t * 1.5 + i * 0.3) % 1, x: lerp(0, c.x, g), y: lerp(0, c.y, g), params: { r: 2 + c.r * g }, z: 3, alpha: t < 0.08 ? 0 : fade }));
      });
      WALKERS.forEach((w, i) => {
        const x = lerp(130, -70, seg(t, 0.3 + w.s * 0.6, 0.92 + w.s * 0.2));
        layers.push(ally(x, w.y, { angle: Math.PI, walk: t * TAU * 8 + i, z: -1 }));
      });
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Cegante não possui corrida.',
};
