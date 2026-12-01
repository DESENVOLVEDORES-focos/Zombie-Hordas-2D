import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';

// Animações EXCLUSIVAS do Tanque (foco: silhueta grande, andar e atacar).
export const animations = {
  idle: idleAnim({ duration: 2.6, sway: 0.4, description: 'Respiração profunda e lenta; ombros sobem e descem.' }),
  walk: walkAnim({ duration: 1.5, speed: 14, bob: 1.1, description: 'Passos pesados, corpo balançando de um lado para o outro.',
    extra: (t) => ({ sx: 1, sy: 1 + Math.sin(t * Math.PI * 4) * 0.015 }) }),
  attack: attackAnim({ duration: 1.0, windup: 0.4, hit: 0.58, lunge: 6, back: 0.4, cam: [12, 0], scene: targetScene(38, 0.58),
    description: 'Investida de ombro com os dois punhos à frente.' }),
  hurt: hurtAnim({ knock: 3, twist: 0.12 }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.25, stainAt: 0.1 }),
};

export const unavailable = {
  run: 'O Tanque não possui corrida.',
  special: 'O Tanque não possui habilidade especial (sua identidade é a silhueta e o peso).',
};
