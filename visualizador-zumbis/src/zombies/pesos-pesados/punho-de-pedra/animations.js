import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, smooth, easeIn, easeOut, bump } from '../../../shared/zombieBase.js';
import { target, targetScene } from '../../../shared/props.js';
import { FIST_REST } from './draw.js';
import stain from './assets/effects/blood-stain.js';
import groundImpact from './assets/effects/ground-impact.js';

const IMPACT = [FIST_REST[0] + 12, FIST_REST[1] - 6]; // onde o punho toca o chão
const DUMMIES = [[58, -14], [46, 34], [-34, 40], [-44, -26]];
const R = 66;

// Animações EXCLUSIVAS do Punho de Pedra.
export const animations = {
  idle: idleAnim({ duration: 2.4, sway: 0.5, description: 'Respira pesado; o punho gigante balança e as rachaduras brilham.',
    extra: (t) => ({ charge: 0.05 + 0.05 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1.4, speed: 16, bob: 0.6, description: 'Passos lentos, o peso do braço gigante inclina o corpo.' }),
  attack: attackAnim({ duration: 0.95, windup: 0.4, hit: 0.58, lunge: 5, back: 0.5, cam: [12, 0], scene: targetScene(36, 0.58),
    description: 'Gancho horizontal com o braço de pedra.' }),
  hurt: hurtAnim({ knock: 4, twist: 0.15 }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.3, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Soco no chão (special)', loop: false, hold: 1.4, duration: 3.0, zoom: 0.68, cam: [10, 4],
    description: 'Ergue o punho de pedra, desce com tudo no chão e o impacto (efeito separado) se expande por uma área ampla, balançando os alvos próximos.',
    pose: (t) => {
      const raise = smooth(seg(t, 0, 0.45)), slam = easeIn(seg(t, 0.5, 0.58));
      return { charge: raise * (1 - slam), swing: slam * (1 - smooth(seg(t, 0.75, 1))), fx: -3 * raise * (1 - slam) + 5 * slam * (1 - seg(t, 0.6, 0.9)),
        kx: seg(t, 0.58, 0.9) < 1 && t > 0.58 ? Math.sin(t * 200) * 1.2 * (1 - seg(t, 0.58, 0.9)) : 0, walk: 0 };
    },
    scene: (t) => {
      const layers = [A(groundImpact, { x: IMPACT[0], y: IMPACT[1], t: seg(t, 0.58, 1), z: -4, alpha: t >= 0.58 ? 1 : 0, scale: 1.05 })];
      DUMMIES.forEach(([x, y], i) => {
        const d = Math.hypot(x - IMPACT[0], y - IMPACT[1]), th = 0.58 + 0.28 * Math.min(1, d / R), hit = bump(t, th, th + 0.12);
        layers.push(target(x, y, { flash: hit > 0.4 ? 1 : 0, shakeX: Math.sin(t * 160 + i) * 2.2 * hit, shakeY: Math.cos(t * 150 + i) * 2.2 * hit }));
      });
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Punho de Pedra não possui corrida.',
};
