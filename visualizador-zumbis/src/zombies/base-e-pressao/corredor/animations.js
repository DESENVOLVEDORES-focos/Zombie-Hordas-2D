import { idleAnim, walkAnim, runAnim, attackAnim, hurtAnim, deathAnim, A, TAU } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import speedLines from './assets/effects/speed-lines.js';

// Animações EXCLUSIVAS do Corredor.
export const animations = {
  idle: idleAnim({ duration: 1.1, sway: 1.8, description: 'Ansioso: pula no lugar, pronto para disparar.',
    extra: (t) => ({ bob: Math.sin(t * TAU * 2) * 0.6, lean: 0.3 }) }),
  walk: walkAnim({ duration: 0.7, speed: 42, bob: 0.9, lean: 0.4, description: 'Trote nervoso, corpo já inclinado.' }),
  run: runAnim({ duration: 0.42, speed: 130, bob: 1.2, lean: 1, cam: [-3, 0],
    description: 'Corrida total: inclinação máxima, braços e pernas em oposição, riscos de velocidade (asset separado).',
    scene: (t) => ({ layers: [A(speedLines, { t: (t * 2) % 1, space: 'body', z: -2 }), A(speedLines, { t: (t * 2 + 0.5) % 1, space: 'body', z: -2, y: 3, alpha: 0.6 })] }) }),
  attack: attackAnim({ duration: 0.55, windup: 0.2, hit: 0.38, lunge: 7, back: 0.4, cam: [9, 0], scene: targetScene(28, 0.38),
    extra: () => ({ lean: 0.7 }), description: 'Arranhão veloz com avanço curto.' }),
  hurt: hurtAnim({ knock: 5, twist: 0.3, extra: () => ({ lean: 0.2 }) }),
  death: deathAnim({ stain, fade: 1.4, spin: 0.5, stainAt: 0.08, stainX: 3 }),
};

export const unavailable = {
  special: 'O Corredor não possui habilidade especial: sua identidade é a corrida (run).',
};
