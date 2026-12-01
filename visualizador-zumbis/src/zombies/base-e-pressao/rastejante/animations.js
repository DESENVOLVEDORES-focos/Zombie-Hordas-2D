import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, TAU } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';

// Animações EXCLUSIVAS do Rastejante.
export const animations = {
  idle: idleAnim({ duration: 2.4, sway: 0.5, description: 'Deitado, respira pesado e balança a cabeça.',
    extra: (t) => ({ mouth: 0.25 + 0.25 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1.5, speed: 10, bob: 1, description: 'Arrasta-se alternando os braços; a perna sã balança atrás.' }),
  attack: attackAnim({ duration: 0.9, windup: 0.35, hit: 0.55, lunge: 8, back: 0.5, cam: [10, 0], scene: targetScene(32, 0.55),
    description: 'Dá um bote rente ao chão e agarra com as duas mãos.' }),
  hurt: hurtAnim({ knock: 3, twist: 0.15 }),
  death: deathAnim({ stain, fade: 1.4, spin: -0.15, stainAt: 0.1, stainX: -2 }),
};

export const unavailable = {
  run: 'O Rastejante não corre: só consegue se arrastar (walk).',
  special: 'O Rastejante não possui habilidade especial.',
};
