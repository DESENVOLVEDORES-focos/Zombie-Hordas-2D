import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, smooth, easeOut } from '../../../../shared/zombieBase.js';
import { targetScene, ally, tintPalette } from '../../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import inspireAura from './assets/effects/inspire-aura.js';
import furyMark from './assets/effects/fury-mark.js';

const R = 58;
const INSIDE = [[32, -26], [42, 20], [-36, -28], [-32, 26]];
const OUTSIDE = [[96, 6]];

// Animações EXCLUSIVAS do Inspirador.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.4, description: 'Postura de comando: peito estufado, capa e estandarte balançando.',
    extra: (t) => ({ special: 0.1 + 0.1 * Math.sin(t * TAU) }) }),
  walk: walkAnim({ duration: 1, speed: 24, bob: 0.5, description: 'Marcha firme.', extra: () => ({ special: 0.15 }) }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 3, cam: [8, 0], scene: targetScene(28, 0.5),
    extra: (t) => ({ mouth: Math.sin(Math.PI * seg(t, 0.2, 0.8)) }), description: 'Soco do punho erguido com um berro de comando.' }),
  hurt: hurtAnim({ knock: 3.5 }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Inspirar (special)', loop: false, hold: 1.4, duration: 3.6, zoom: 0.55, cam: [20, 0],
    description: 'Ergue o punho e o estandarte; a aura se expande e os aliados dentro dela entram em fúria (pele avermelhada, olhos em brasa, marca de raiva, movimento acelerado). Aliado fora do raio fica igual.',
    pose: (t) => ({ special: smooth(seg(t, 0.05, 0.22)) * (1 - smooth(seg(t, 0.82, 1))), mouth: Math.sin(Math.PI * seg(t, 0.2, 0.7)), walk: 0 }),
    scene: (t) => {
      const k = seg(t, 0.2, 0.6), layers = [A(inspireAura, { t: k, params: { r: R * easeOut(k), ph: t * TAU * 4 }, z: -4, alpha: t < 0.2 ? 0 : 1 - seg(t, 0.88, 1) })];
      INSIDE.forEach(([x, y], i) => {
        const tA = 0.2 + 0.4 * Math.min(1, Math.hypot(x, y) / R), f = smooth(seg(t, tA, tA + 0.12));
        const pal = tintPalette('#d03a2a', f * 0.8, f > 0.4 ? { eye: '#ff5a3a' } : {});
        layers.push(ally(x + Math.sin(t * 90 + i) * 0.5 * f, y, { pal, glow: '#ff3a20', glowA: 0.6 * f, angle: Math.PI + i * 0.5, walk: TAU * (2 * t + 9 * Math.max(0, t - tA) * f), swing: 0.5 * f }));
        layers.push(A(furyMark, { x, y: y - 3, t: (t * 3) % 1, z: 2, alpha: f, scale: 1.3 }));
      });
      OUTSIDE.forEach(([x, y]) => layers.push(ally(x, y, { angle: Math.PI, walk: TAU * 2 * t })));
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Inspirador não possui corrida.',
};
