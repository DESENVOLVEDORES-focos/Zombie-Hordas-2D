import { idleAnim, walkAnim, hurtAnim, makeAnim, A, TAU, seg, smooth } from '../../../shared/zombieBase.js';
import stain from './assets/effects/blood-stain.js';
import explosion from './assets/effects/volatile-explosion.js';

// Animações EXCLUSIVAS do Explosivo. Não existe `death`: o special (explosão) causa a morte.
export const animations = {
  idle: idleAnim({ duration: 1.8, sway: 0.3, description: 'Respira com dificuldade; rachaduras piscam fraco.',
    extra: (t) => ({ special: 0.1 + 0.1 * Math.sin(t * TAU * 2) }) }),
  walk: walkAnim({ duration: 1.3, speed: 16, bob: 0.3, description: 'Passos pesados e instáveis.', extra: (t) => ({ special: 0.12 + 0.08 * Math.sin(t * TAU * 2) }) }),
  hurt: hurtAnim({ knock: 3, extra: () => ({ special: 0.45 }) }),
  special: makeAnim({
    id: 'special', label: 'Explosão (special — causa a morte)', loop: false, hold: 1.8, duration: 2.6, zoom: 0.8,
    description: 'Incha, as rachaduras ficam incandescentes e o corpo estoura. A explosão é a própria morte: não existe animação de morte separada. Fica uma mancha de sangue (asset separado).',
    pose: (t) => {
      const c = smooth(seg(t, 0, 0.58));
      return { special: c, walk: 0, kx: Math.sin(t * 150) * 1.1 * c, ky: Math.cos(t * 130) * 0.9 * c, hidden: t >= 0.6, mouth: c };
    },
    scene: (t) => ({
      layers: [
        A(stain, { t: seg(t, 0.64, 0.9), z: -5, alpha: t >= 0.64 ? 1 : 0, scale: 1.1 }),
        A(explosion, { t: seg(t, 0.58, 0.99), z: 3, alpha: t >= 0.58 ? 1 : 0 }),
      ],
    }),
  }),
};

export const unavailable = {
  run: 'O Explosivo não possui corrida.',
  attack: 'O Explosivo não ataca de outra forma: sua habilidade é a própria explosão (special).',
  death: 'Sem animação de morte separada: a explosão (special) é a morte.',
};
