import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';

// Animações EXCLUSIVAS do Zumbi Comum.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.7 }),
  walk: walkAnim({ duration: 1, speed: 22, bob: 0.4 }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 3, cam: [8, 0], scene: targetScene(26, 0.5),
    description: 'Braços estendidos agarram à frente (reach cresce com swing).' }),
  hurt: hurtAnim({ knock: 4 }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
};

export const unavailable = {
  run: 'O Zumbi Comum não corre: só possui a caminhada.',
  special: 'O Zumbi Comum não possui habilidade especial.',
};
