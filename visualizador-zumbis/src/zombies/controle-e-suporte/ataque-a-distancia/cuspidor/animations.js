import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, bump } from '../../../../shared/zombieBase.js';
import { target } from '../../../../shared/props.js';
import { sparks } from '../../../../shared/fx.js';
import { D } from '../../../../shared/zombieBase.js';
import stain from './assets/effects/blood-stain.js';
import acidSpit from './assets/projectiles/acid-spit.js';
import acidLob from './assets/projectiles/acid-lob.js';
import acidPuddle from './assets/effects/acid-puddle.js';

const TX = 56, LX = 70;

// Animações EXCLUSIVAS do Cuspidor.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.4, description: 'Respira com a bolsa de ácido pulsando; baba escorre.',
    extra: (t) => ({ special: 0.25 + 0.2 * Math.sin(t * TAU), mouth: 0.2 }) }),
  walk: walkAnim({ duration: 1.1, speed: 22, bob: 0.4, extra: (t) => ({ mouth: 0.15, special: 0.2 }) }),
  attack: attackAnim({
    duration: 0.9, windup: 0.4, hit: 0.5, lunge: 2, back: 0.3, cam: [24, 0], zoom: 0.8,
    description: 'Cospe uma gota de ácido (projétil de ataque, separado) em linha reta.',
    extra: (t) => ({ mouth: smooth(seg(t, 0.25, 0.45)) * (1 - seg(t, 0.55, 0.9)), special: bump(t, 0.1, 0.55) * 0.8, swing: 0 }),
    scene: (t) => ({
      layers: [
        A(acidSpit, { t: (t * 5) % 1, x: lerp(15, TX - 6, seg(t, 0.5, 0.78)), alpha: t > 0.5 && t < 0.78 ? 1 : 0, z: 1 }),
        target(TX, 0, { flash: bump(t, 0.78, 0.95) }),
        D((ctx) => sparks(ctx, 0, 0, seg(t, 0.78, 1), 9, 14, '#b6ff3c', 7, 1.4), { x: TX - 5, z: 2, alpha: t > 0.78 ? 1 : 0 }),
      ],
    }),
  }),
  hurt: hurtAnim({ knock: 4, extra: () => ({ mouth: 0.6 }) }),
  death: deathAnim({ stain, fade: 1.4, spin: 0.25, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Glóbulo ácido em arco (special)', loop: false, hold: 1.2, duration: 2.2, zoom: 0.7, cam: [34, 0],
    description: 'Infla as bochechas e lança um glóbulo grande em arco (projétil especial, separado). Ao cair forma uma poça de ácido (efeito separado).',
    pose: (t) => ({
      special: smooth(seg(t, 0, 0.4)) * (1 - smooth(seg(t, 0.45, 0.6))), mouth: smooth(seg(t, 0.35, 0.45)) * (1 - seg(t, 0.55, 0.9)),
      fx: -3 * smooth(seg(t, 0, 0.4)) + 5 * bump(t, 0.4, 0.6), walk: 0,
    }),
    scene: (t) => {
      const k = seg(t, 0.45, 0.8), x = lerp(14, LX, k);
      return {
        layers: [
          A(acidLob, { t: (t * 3) % 1, x, params: { h: 30 * Math.sin(Math.PI * k) + 3 }, alpha: t > 0.45 && t < 0.8 ? 1 : 0, z: 2 }),
          A(acidPuddle, { t: (t * 2) % 1, x: LX, z: -3, params: { grow: seg(t, 0.8, 1) }, alpha: t >= 0.8 ? 1 : 0, scale: 1.2 }),
        ],
      };
    },
  }),
};

export const unavailable = {
  run: 'O Cuspidor não possui corrida: ele se posiciona e cospe.',
};
