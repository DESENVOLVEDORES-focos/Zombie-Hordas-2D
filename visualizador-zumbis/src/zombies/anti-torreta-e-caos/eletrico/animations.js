import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, D, TAU, seg, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { targetScene, turret, player } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import electricArc from './assets/effects/electric-arc.js';
import empPulse from './assets/effects/emp-pulse.js';

const R = 84;
const TURRETS = [[52, -28], [44, 36]];
const PLAYER = [74, 4];

// Animações EXCLUSIVAS do Elétrico.
export const animations = {
  idle: idleAnim({ duration: 1.2, sway: 0.5, description: 'Crepita: faíscas sobem entre as bobinas dos ombros.',
    extra: (t) => ({ special: 0.15 + 0.1 * Math.sin(t * TAU * 3) }) }),
  walk: walkAnim({ duration: 1, speed: 24, bob: 0.4, extra: () => ({ special: 0.12 }) }),
  attack: attackAnim({
    duration: 0.7, windup: 0.25, hit: 0.45, lunge: 3, cam: [10, 0],
    description: 'Toque eletrificado: um arco curto salta da mão para o alvo.',
    scene: targetScene(28, 0.45, (t) => [A(electricArc, { x: 14, y: 8.4, t: (t * 4) % 1, params: { dx: 10, dy: -8, seed: 3 }, alpha: t > 0.42 && t < 0.7 ? 1 : 0, z: 2 })]),
  }),
  hurt: hurtAnim({ knock: 3.5, extra: () => ({ special: 0.6 }) }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Pulso EMP + arcos (special)', loop: false, hold: 1.5, duration: 3.6, zoom: 0.55, cam: [30, 0],
    description: 'Emite um pulso EMP. Quando a onda alcança, arcos elétricos atingem as torretas (que se desligam, soltando fumaça) e também o jogador (atordoado).',
    pose: (t) => ({ special: smooth(seg(t, 0, 0.2)) * (1 - smooth(seg(t, 0.75, 1)) * 0.8), walk: 0, kx: Math.sin(t * 140) * 0.5 * bump(t, 0.05, 0.6) }),
    scene: (t) => {
      const k = seg(t, 0.2, 0.62), layers = [A(empPulse, { t: k, params: { r: R * easeOut(k) }, z: -3, alpha: t < 0.2 ? 0 : 1 })];
      const hit = (x, y, extraDelay = 0) => 0.2 + 0.42 * Math.min(1, Math.hypot(x, y) / R) + extraDelay;
      TURRETS.forEach(([x, y], i) => {
        const th = hit(x, y), on = t >= th, dis = on ? smooth(seg(t, th, th + 0.06)) : 0;
        layers.push(turret(x, y, { aim: Math.PI + i * 0.3, flash: on && t < th + 0.05 ? 1 : 0, disabled: dis, time: t * 6 }));
        if (on && t < th + 0.35) layers.push(A(electricArc, { t: (t * 6 + i * 0.3) % 1, params: { dx: x - 6, dy: y, seed: 7 + i * 4 }, x: 6, z: 2, alpha: 1 - seg(t, th + 0.25, th + 0.35) }));
      });
      const tp = hit(PLAYER[0], PLAYER[1]);
      layers.push(player(PLAYER[0], PLAYER[1], { flash: t >= tp && t < tp + 0.05 ? 1 : 0, stun: t > tp ? 1 : 0, time: t * 6 }));
      if (t >= tp && t < tp + 0.4) layers.push(A(electricArc, { t: (t * 6) % 1, params: { dx: PLAYER[0] - 6, dy: PLAYER[1], seed: 31 }, x: 6, z: 2, alpha: 1 - seg(t, tp + 0.3, tp + 0.4) }));
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Elétrico não possui corrida.',
};
