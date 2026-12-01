import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, D, A, TAU, seg, lerp, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { target, targetScene } from '../../../shared/props.js';
import { sparks } from '../../../shared/fx.js';
import stain from './assets/effects/blood-stain.js';

// Animações EXCLUSIVAS do Escudo (ataque, empurrão e reação do escudo). Sem special.
export const animations = {
  idle: idleAnim({ duration: 2.2, sway: 0.3, description: 'Agachado atrás do escudo, balançando levemente.' }),
  walk: walkAnim({ duration: 1.3, speed: 16, bob: 0.6, description: 'Avança com a porta à frente.' }),
  attack: attackAnim({
    label: 'Ataque (batida do escudo)', duration: 0.8, windup: 0.35, hit: 0.5, lunge: 4, back: 0.3, cam: [14, 0],
    description: 'Recolhe o escudo e o bate à frente contra o alvo.',
    extra: () => ({}), scene: targetScene(36, 0.5),
  }),
  shove: makeAnim({
    id: 'shove', label: 'Empurrão com o escudo', loop: false, hold: 0.8, duration: 1.4, zoom: 0.8, cam: [20, 0],
    description: 'Prepara o ombro, avança e empurra o alvo com a face inteira do escudo, deslizando-o para trás.',
    pose: (t) => {
      const w = smooth(seg(t, 0, 0.3)), p = easeOut(seg(t, 0.3, 0.5)), r = smooth(seg(t, 0.8, 1));
      return { swing: lerp(-0.25 * w, 1, p) * (1 - r), fx: -3 * w + 12 * p * (1 - r) + 3 * r * 0, walk: t * TAU * 3 * (t > 0.3 && t < 0.8 ? 1 : 0), charge: bump(t, 0.5, 0.7) * 0.8 };
    },
    scene: (t) => {
      const push = easeOut(seg(t, 0.45, 0.85)), tx = 40 + 22 * push;
      return {
        layers: [
          target(tx, 0, { flash: bump(t, 0.5, 0.62) > 0.3 ? 1 : 0, shakeY: Math.sin(t * 120) * 1.2 * bump(t, 0.5, 0.85) }),
          D((ctx) => { ctx.strokeStyle = 'rgba(210,200,180,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; for (const y of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(tx - 7, y); ctx.stroke(); } }, { z: -3, alpha: seg(t, 0.45, 0.6) * (1 - seg(t, 0.85, 1)) }),
          D((ctx) => sparks(ctx, 0, 0, seg(t, 0.5, 0.8), 10, 12, '#ffe8b0', 4, 1), { x: 36, y: 0, z: 2, alpha: t > 0.5 ? 1 : 0 }),
        ],
      };
    },
  }),
  hurt: hurtAnim({
    knock: 2, twist: 0.1, description: 'O escudo absorve o golpe: vibra e solta faíscas.',
    extra: (t) => ({ charge: bump(t, 0, 0.7) }),
    scene: (t) => ({ layers: [D((ctx) => sparks(ctx, 0, 0, seg(t, 0, 0.6), 9, 12, '#ffe8b0', 6, 1), { x: 17, y: -4, z: 2, alpha: t < 0.6 ? 1 : 0 })] }),
  }),
  death: deathAnim({ stain, fade: 1.8, spin: -0.2, stainAt: 0.1 }),
};

export const unavailable = {
  run: 'O Escudo não possui corrida.',
  special: 'O Escudo não possui habilidade especial: só ataque e empurrão (shove).',
};
