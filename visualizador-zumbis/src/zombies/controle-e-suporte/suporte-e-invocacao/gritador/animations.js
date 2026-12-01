import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, smooth, bump } from '../../../../shared/zombieBase.js';
import { targetScene, ally } from '../../../../shared/props.js';
import { travel } from '../../../../shared/motion.js';
import stain from './assets/effects/blood-stain.js';
import screamWave from './assets/effects/scream-wave.js';
import call from './assets/effects/reinforcement-call.js';

const BEACONS = [[62, -38], [76, 4], [60, 42]];
const STOPS = [[34, -18], [40, 4], [32, 24]];

// Animações EXCLUSIVAS do Gritador.
export const animations = {
  idle: idleAnim({ duration: 1.4, sway: 0.8, description: 'Treme e respira fundo, cabelo ondulando.',
    extra: (t) => ({ charge: 0.25 + 0.2 * Math.sin(t * TAU), mouth: 0.2 }) }),
  walk: walkAnim({ duration: 1, speed: 22, bob: 0.5, extra: () => ({ charge: 0.2, mouth: 0.25 }) }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 3, cam: [8, 0], scene: targetScene(28, 0.5),
    extra: (t) => ({ mouth: bump(t, 0.2, 0.75) }), description: 'Arranha o alvo com um berro curto.' }),
  hurt: hurtAnim({ knock: 4, extra: () => ({ mouth: 0.7 }) }),
  death: deathAnim({ stain, fade: 1.4, spin: -0.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Grito de reforços (special)', loop: false, hold: 1.4, duration: 4.2, zoom: 0.5, cam: [30, 0],
    description: 'Preparação (inspira, peito infla), GRITO com ondas em cone (efeito separado) e chamado de reforços: marcadores surgem à frente e figurantes correm até o Gritador.',
    pose: (t) => {
      const prep = smooth(seg(t, 0, 0.3)), scream = seg(t, 0.3, 0.8);
      return {
        charge: prep * (1 - smooth(seg(t, 0.78, 0.95)) * 0.8), mouth: smooth(seg(t, 0.3, 0.38)) * (1 - smooth(seg(t, 0.8, 0.92))),
        fx: -3 * prep * (1 - seg(t, 0.3, 0.4)), kx: scream > 0 && scream < 1 ? Math.sin(t * 160) * 0.7 : 0, walk: 0, swing: 0,
      };
    },
    scene: (t) => {
      const layers = [A(screamWave, { space: 'body', x: 12, t: (t * 3.2) % 1, alpha: t > 0.3 && t < 0.8 ? 1 - 0.8 * seg(t, 0.72, 0.8) : 0, z: 2 })];
      BEACONS.forEach(([x, y], i) => {
        const s0 = 0.46 + i * 0.03;
        layers.push(A(call, { x, y, t: seg(t, s0, 0.95), z: -3, alpha: t >= s0 ? 1 : 0, scale: 1.3 }));
        const spawn = seg(t, s0 + 0.08, s0 + 0.16), p = travel([x, y], STOPS[i], s0 + 0.1, 0.98, t);
        if (t >= s0 + 0.08) layers.push(ally(p.x, p.y, { spawnT: spawn, angle: Math.PI + (STOPS[i][1] - y) * 0.003, walk: p.moving ? t * TAU * 11 : 0, swing: 0 }));
      });
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Gritador não possui corrida.',
};
