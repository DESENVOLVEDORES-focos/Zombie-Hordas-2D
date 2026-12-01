import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, bump } from '../../../../shared/zombieBase.js';
import { target } from '../../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import sporeCloud from './assets/effects/spore-cloud.js';
import fungusGrowth from './assets/effects/fungus-growth.js';

const TX = 46;

// Animações EXCLUSIVAS do Fúngico.
export const animations = {
  idle: idleAnim({ duration: 2.4, sway: 0.5, description: 'Os cogumelos pulsam lentamente enquanto ele respira.',
    extra: (t) => ({ special: 0.12 + 0.12 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1.2, speed: 20, bob: 0.4, extra: () => ({ special: 0.1 }) }),
  attack: attackAnim({
    duration: 1.0, windup: 0.3, hit: 0.45, lunge: 2, cam: [22, 0], zoom: 0.8,
    description: 'Expele uma nuvem de esporos (efeito separado) que contamina o alvo e faz o fungo brotar nele.',
    extra: (t) => ({ special: bump(t, 0.2, 0.7) * 0.7 }),
    scene: (t) => ({
      layers: [
        target(TX, 0, { flash: bump(t, 0.7, 0.85) }),
        A(fungusGrowth, { x: TX, t: seg(t, 0.72, 1), scale: 0.3, z: -3, alpha: t > 0.72 ? 1 : 0 }),
        A(sporeCloud, { t: (t * 2) % 1, x: lerp(14, TX - 4, seg(t, 0.4, 0.8)), scale: lerp(0.4, 1.1, seg(t, 0.4, 0.8)), params: { k: 0.4 + 0.6 * seg(t, 0.4, 0.9) }, alpha: t > 0.4 ? 1 - seg(t, 0.85, 1) : 0, z: 2 }),
      ],
    }),
  }),
  hurt: hurtAnim({ knock: 3, scene: (t) => ({ layers: [A(sporeCloud, { t, scale: 0.55, alpha: bump(t, 0, 0.9), params: { k: 0.3 + 0.7 * t }, z: 2 })] }) }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1,
    layers: (t) => [A(sporeCloud, { t, scale: 0.8, alpha: bump(t, 0.05, 0.9), params: { k: seg(t, 0, 0.8) }, z: 2 })] }),
  special: makeAnim({
    id: 'special', label: 'Crescimento fúngico (special)', loop: false, hold: 1.2, duration: 2.6, zoom: 0.85,
    description: 'Os cogumelos incham e o micélio se espalha pelo chão ao redor, com cogumelos brotando e esporos subindo.',
    pose: (t) => ({ special: smooth(seg(t, 0, 0.5)) * (1 - smooth(seg(t, 0.9, 1)) * 0.6), walk: 0, mouth: bump(t, 0.1, 0.7) * 0.5 }),
    scene: (t) => ({
      layers: [
        A(fungusGrowth, { t: seg(t, 0.1, 0.85), z: -3, scale: 1.1 }),
        A(sporeCloud, { t: (t * 2) % 1, y: -4, scale: 1.2, alpha: bump(t, 0.1, 1) * 0.8, params: { k: seg(t, 0.1, 0.9) }, z: 2 }),
      ],
    }),
  }),
};

export const unavailable = {
  run: 'O Fúngico não possui corrida.',
};
