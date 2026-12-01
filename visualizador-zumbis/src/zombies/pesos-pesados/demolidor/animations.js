import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, easeIn, easeOut, bump } from '../../../shared/zombieBase.js';
import { target, targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import shockwave from './assets/effects/slam-shockwave.js';
import rubble from './assets/effects/rubble.js';

const IMPACT = [30, 0];

// Animações EXCLUSIVAS do Demolidor.
export const animations = {
  idle: idleAnim({ duration: 2.4, sway: 0.5, description: 'Respiração pesada, ombros colossais subindo e descendo.' }),
  walk: walkAnim({ duration: 1.4, speed: 16, bob: 0.9, description: 'Marcha pesada, punhos balançando.' }),
  attack: attackAnim({
    label: 'Ataque normal (soco duplo)', duration: 0.85, windup: 0.35, hit: 0.52, lunge: 6, back: 0.35, cam: [12, 0], scene: targetScene(40, 0.52),
    description: 'Soco rápido com os dois punhos à frente — golpe normal, sem efeitos de área.',
  }),
  hurt: hurtAnim({ knock: 3.5, twist: 0.12 }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.2, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Ataque especial (esmagamento)', loop: false, hold: 1.4, duration: 2.6, zoom: 0.8, cam: [26, 0],
    description: 'Golpe MAIS FORTE e visualmente distinto: ergue os dois punhos acima da cabeça, dá um passo e os desce sobre o chão; onda de choque em leque e entulho voam à frente, arremessando os alvos.',
    pose: (t) => {
      const raise = smooth(seg(t, 0, 0.5)), slam = easeIn(seg(t, 0.55, 0.64)), rec = smooth(seg(t, 0.8, 1));
      return { charge: raise * (1 - slam), swing: slam * (1 - rec), fx: -4 * raise * (1 - slam) + 10 * slam * (1 - rec), lift: 5 * Math.sin(Math.PI * seg(t, 0.5, 0.66)),
        sy: 1 - 0.1 * bump(t, 0.6, 0.78), sx: 1 + 0.1 * bump(t, 0.6, 0.78), walk: 0, kx: t > 0.64 && t < 0.8 ? Math.sin(t * 220) * 1.4 * (1 - seg(t, 0.64, 0.8)) : 0 };
    },
    scene: (t) => {
      const u = seg(t, 0.64, 1), on = t >= 0.64 ? 1 : 0, fly = easeOut(seg(t, 0.66, 0.9));
      return {
        layers: [
          A(shockwave, { x: IMPACT[0], y: IMPACT[1], t: u, z: -4, alpha: on, scale: 1.1 }),
          A(rubble, { x: IMPACT[0] + 6, y: IMPACT[1], t: u, z: 2, alpha: on, scale: 1.2 }),
          target(58 + fly * 22, -14 - fly * 8, { flash: bump(t, 0.68, 0.78) > 0.3 ? 1 : 0, shakeX: Math.sin(t * 80) * 1.2 * (1 - fly) }),
          target(62 + fly * 24, 16 + fly * 8, { flash: bump(t, 0.7, 0.8) > 0.3 ? 1 : 0, shakeX: Math.sin(t * 90) * 1.2 * (1 - fly) }),
        ],
      };
    },
  }),
};

export const unavailable = {
  run: 'O Demolidor não possui corrida.',
};
