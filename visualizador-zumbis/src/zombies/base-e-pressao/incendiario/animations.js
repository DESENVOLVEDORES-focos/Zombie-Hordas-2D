import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, D, TAU, seg, lerp, clamp, bump } from '../../../shared/zombieBase.js';
import { target, targetScene } from '../../../shared/props.js';
import { fireBlob } from '../../../shared/fx.js';
import stain from './assets/effects/blood-stain.js';
import fireProjectile from './assets/projectiles/fire-projectile.js';
import flameTrail from './assets/effects/flame-trail.js';

const TX = 58; // posição do alvo demonstrativo

// Animações EXCLUSIVAS do Incendiário.
export const animations = {
  idle: idleAnim({ duration: 1.6, sway: 0.5, description: 'Parado, as chamas dos ombros e das mãos tremulam.' }),
  walk: walkAnim({ duration: 1.1, speed: 22, bob: 0.4 }),
  attack: attackAnim({
    duration: 1.0, windup: 0.4, hit: 0.55, lunge: 2, back: 0.5, cam: [22, 0], zoom: 0.8,
    description: 'Arremessa uma bola de fogo (projétil separado) que acerta o alvo.',
    scene: (t) => ({
      layers: [
        A(fireProjectile, { t: (t * 6) % 1, x: lerp(14, TX - 6, seg(t, 0.52, 0.85)), alpha: t > 0.52 && t < 0.85 ? 1 : 0, z: 1 }),
        target(TX, 0, { flash: bump(t, 0.85, 1) }),
        D((ctx) => { const k = seg(t, 0.85, 1); if (k > 0 && k < 1) fireBlob(ctx, 0, 0, 8 * (1 - k * 0.4), k * 8, 41, 1 - k * 0.6); }, { x: TX, z: 2 }),
      ],
    }),
  }),
  hurt: hurtAnim({ knock: 3 }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Rastro de chamas (special)', loop: false, hold: 1, duration: 3.2, zoom: 0.8, cam: [0, 0],
    description: 'Corre deixando um rastro de chamas (asset separado) que se acende atrás dele e se apaga com o tempo.',
    pose: (t) => {
      const m = seg(t, 0, 0.6);
      return { x: lerp(-32, 34, m), walk: t * TAU * 7, special: m > 0 && m < 1 ? 1 : 0, lean: 0.3, bob: 0.5 };
    },
    scene: (t) => ({
      layers: Array.from({ length: 10 }, (_, i) => {
        const xi = -32 + i * 7, pass = 0.6 * ((xi + 32) / 66);
        const grow = seg(t, pass, pass + 0.04), life = 1 - seg(t, pass + 0.06, pass + 0.5);
        return A(flameTrail, { x: xi - 3, y: 1, t: (t * 8 + i * 0.13) % 1, z: -2, alpha: t >= pass ? 1 : 0, params: { life: clamp(grow * life), seed: 8 + i } });
      }),
    }),
  }),
};

export const unavailable = {
  run: 'O Incendiário não possui corrida própria.',
};
