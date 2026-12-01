import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, A, seg, bump, makeAnim, D } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import armorSparks from './assets/effects/armor-sparks.js';

// Três impactos seguidos (posições no espaço do corpo) para destacar a reação da armadura.
const HITS = [{ t: 0.04, x: 14, y: -7, dir: -0.3 }, { t: 0.36, x: 15, y: 6, dir: 0.4 }, { t: 0.66, x: 2, y: -17, dir: -1.2 }];

// Animações EXCLUSIVAS do Blindado (destaque: armadura e reação ao impacto). Sem special.
export const animations = {
  idle: idleAnim({ duration: 2.6, sway: 0.3, description: 'Postura imóvel; a viseira pulsa em vermelho.' }),
  walk: walkAnim({ duration: 1.5, speed: 14, bob: 0.8, description: 'Passo metálico e pesado.' }),
  attack: attackAnim({ duration: 1.0, windup: 0.4, hit: 0.58, lunge: 5, back: 0.3, cam: [12, 0], scene: targetScene(38, 0.58),
    description: 'Soco blindado com as manoplas.' }),
  hurt: hurtAnim({
    knock: 2, twist: 0.1, duration: 1.1,
    description: 'Reação à armadura: três impactos seguidos. As placas deslocam, a viseira pisca e faíscas de ricochete (efeito separado) saem de cada ponto atingido.',
    extra: (t) => {
      const c = HITS.reduce((m, h) => Math.max(m, bump(t, h.t, h.t + 0.2)), 0);
      return { charge: c, kx: Math.sin(t * 200) * 0.6 * c, hitFlash: 0 };
    },
    scene: (t) => ({ layers: HITS.map((h) => A(armorSparks, { space: 'body', x: h.x, y: h.y, t: seg(t, h.t, h.t + 0.4), z: 2, alpha: t >= h.t ? 1 : 0, scale: 1.3, angle: 0, params: { dir: h.dir } })) }),
  }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.2, stainAt: 0.12 }),
};

export const unavailable = {
  run: 'O Blindado não possui corrida.',
  special: 'O Blindado não possui habilidade especial (destaque: armadura e reação a impactos).',
};
