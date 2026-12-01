import { idleAnim, walkAnim, runAnim, hurtAnim, makeAnim, A, TAU, seg, smooth } from '../../../shared/zombieBase.js';
import stain from './assets/effects/blood-stain.js';
import explosion from './assets/effects/explosion.js';

// Animações EXCLUSIVAS do Kamikaze. Não existe `death`: a explosão (special) é o fim.
export const animations = {
  idle: idleAnim({ duration: 1.2, sway: 1.4, description: 'Treme de ansiedade; a luz do tanque pisca.',
    extra: (t) => ({ bob: Math.sin(t * TAU * 2) * 0.5, lean: 0.2 }) }),
  walk: walkAnim({ duration: 0.75, speed: 38, bob: 0.8, lean: 0.4 }),
  run: runAnim({ duration: 0.45, speed: 120, bob: 1, lean: 1, mouth: 1, description: 'Disparada em direção ao alvo, gritando.',
    extra: () => ({ mouth: 0.9 }) }),
  hurt: hurtAnim({ knock: 4, twist: 0.3 }),
  special: makeAnim({
    id: 'special', label: 'Explosão (special — animação final)', loop: false, hold: 1.8, duration: 2.0, zoom: 0.85,
    description: 'Acende o pavio, o tanque infla e brilha, o corpo estoura. A explosão é o fim: não existe animação de morte depois dela. Sobra uma mancha de sangue (asset separado).',
    pose: (t) => {
      const c = smooth(seg(t, 0, 0.45));
      return { special: c, walk: t * TAU * 9, lean: 0.5, mouth: 1, kx: Math.sin(t * 160) * 0.9 * c, ky: Math.cos(t * 140) * 0.7 * c, hidden: t >= 0.46 };
    },
    scene: (t) => ({
      layers: [
        A(stain, { t: seg(t, 0.5, 0.8), z: -5, alpha: t >= 0.5 ? 1 : 0 }),
        A(explosion, { t: seg(t, 0.45, 0.98), z: 3, alpha: t >= 0.45 ? 1 : 0 }),
      ],
    }),
  }),
};

export const unavailable = {
  attack: 'O Kamikaze não ataca de outra forma: seu "ataque" é explodir (veja special).',
  death: 'Sem animação de morte separada: a explosão (special) é a animação final.',
};
