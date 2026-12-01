import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, easeOut, bump } from '../../../../shared/zombieBase.js';
import { target } from '../../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import tongue from './assets/effects/tongue.js';

const MOUTH_X = 11;

// Animações EXCLUSIVAS do Puxador.
export const animations = {
  idle: idleAnim({ duration: 2.2, sway: 0.6, description: 'Respira com a boca entreaberta; a língua enrolada balança.',
    extra: (t) => ({ mouth: 0.05 + 0.05 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1.2, speed: 20, bob: 0.4 }),
  attack: attackAnim({
    duration: 0.8, windup: 0.3, hit: 0.5, lunge: 2, back: 0.3, cam: [18, 0], zoom: 0.85,
    description: 'Chicote curto de língua (asset `tongue`, comprimento ~30) contra o alvo à frente.',
    extra: (t) => ({ mouth: bump(t, 0.2, 0.75), swing: 0 }),
    scene: (t) => {
      const len = 30 * (t < 0.5 ? easeOut(seg(t, 0.3, 0.5)) : 1 - smooth(seg(t, 0.5, 0.75)));
      return { layers: [A(tongue, { space: 'body', x: MOUTH_X, t: 0, params: { len, ph: t * TAU * 2 }, z: 1 }), target(MOUTH_X + 33, 0, { flash: bump(t, 0.48, 0.65) })] };
    },
  }),
  hurt: hurtAnim({ knock: 4, extra: () => ({ mouth: 0.5 }) }),
  death: deathAnim({ stain, fade: 1.4, spin: -0.3, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Língua agarra e puxa (special)', loop: false, hold: 1, duration: 2.6, zoom: 0.62, cam: [38, 0],
    description: 'Abre a boca, a língua se estende até o alvo distante, o agarra e recolhe arrastando-o até o zumbi.',
    pose: (t) => ({ mouth: smooth(seg(t, 0, 0.2)) * (1 - smooth(seg(t, 0.88, 1))), fx: -4 * smooth(seg(t, 0.5, 0.65)) * (1 - smooth(seg(t, 0.85, 1))), walk: 0 }),
    scene: (t) => {
      const ext = easeOut(seg(t, 0.2, 0.45)), ret = smooth(seg(t, 0.55, 0.9));
      const len = t < 0.55 ? 68 * ext : lerp(68, 10, ret);
      const tx = MOUTH_X + len + 4;
      return {
        layers: [
          A(tongue, { space: 'body', x: MOUTH_X, t: 0, params: { len: t > 0.9 ? len * (1 - seg(t, 0.9, 1)) : len, ph: t * TAU * 3 }, z: 1, alpha: t > 0.2 ? 1 : 0 }),
          target(tx, 0, { flash: t > 0.45 && t < 0.55 ? 1 : 0, shakeY: t > 0.55 ? Math.sin(t * 90) * 0.8 : 0 }),
        ],
      };
    },
  }),
};

export const unavailable = {
  run: 'O Puxador não possui corrida: sua ameaça é a língua (attack/special).',
};
