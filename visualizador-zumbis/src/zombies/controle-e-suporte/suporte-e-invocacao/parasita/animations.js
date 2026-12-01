import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, bump } from '../../../../shared/zombieBase.js';
import { target, targetScene } from '../../../../shared/props.js';
import { travel } from '../../../../shared/motion.js';
import stain from './assets/effects/blood-stain.js';
import worm from './assets/creatures/parasite-worm.js';
import nestBurst from './assets/effects/nest-burst.js';

// 4 minhocas: duas atacam o alvo à frente, duas seguem andando para longe (nenhuma volta).
const WORMS = [
  { s: [-6, -9], e: [32, -8], atk: true, delay: 0 },
  { s: [-6, 9], e: [32, 8], atk: true, delay: 0.02 },
  { s: [-9, -4], e: [-70, -40], atk: false, delay: 0.01 },
  { s: [-9, 5], e: [-70, 36], atk: false, delay: 0.03 },
];

// Animações EXCLUSIVAS do Parasita.
export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.5, description: 'O ninho pulsa; as minhocas espiam pelos buracos.',
    extra: (t) => ({ special: 0.2 + 0.2 * Math.sin(t * TAU), mouth: 0.2 }) }),
  walk: walkAnim({ duration: 1.1, speed: 21, bob: 0.4, extra: (t) => ({ special: 0.15 + 0.15 * Math.sin(t * TAU * 2) }) }),
  attack: attackAnim({ duration: 0.8, windup: 0.3, hit: 0.5, lunge: 3, cam: [8, 0], scene: targetScene(27, 0.5),
    extra: () => ({}), description: 'Golpe com as mãos e mordida com o verme pendurado na boca.' }),
  hurt: hurtAnim({ knock: 3, scene: (t) => ({ layers: [A(nestBurst, { t, x: -7, scale: 0.6, space: 'body', z: -1, alpha: bump(t, 0, 0.9) })] }) }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1, layers: (t) => [A(nestBurst, { t: seg(t, 0, 0.7), x: -6, scale: 0.8, z: 1 })] }),
  special: makeAnim({
    id: 'special', label: 'Liberar minhocas (special)', loop: false, hold: 1.2, duration: 4.2, zoom: 0.62, cam: [-6, 0],
    description: 'O ninho incha e estoura; 4 minhocas (criaturas independentes) saem, andam e duas atacam o alvo. Elas não somem nem voltam ao Parasita.',
    pose: (t) => ({ special: smooth(seg(t, 0, 0.2)) * (1 - 0.5 * smooth(seg(t, 0.35, 0.6))), mouth: bump(t, 0.1, 0.4), walk: 0, kx: Math.sin(t * 90) * 0.5 * bump(t, 0.05, 0.25) }),
    scene: (t) => ({
      layers: [
        target(32, 0, { flash: bump(t, 0.7, 0.75) + bump(t, 0.82, 0.87) + bump(t, 0.94, 0.99) }),
        A(nestBurst, { t: seg(t, 0.2, 0.5), x: -7, scale: 1.2, z: 1, alpha: t >= 0.2 ? 1 : 0 }),
        ...WORMS.map((w, i) => {
          const t0 = 0.3 + w.delay;
          if (t < t0) return null;
          const tEmerge = t0 + 0.1;
          const pos = travel(w.s, w.e, tEmerge, w.atk ? 0.7 : 1.1, t, { keepGoing: !w.atk });
          const phs = (t * 4.2 * (w.atk ? 3 : 2.6) + i * 0.27) % 1;
          if (t < tEmerge) return A(worm, { anim: 'emerge', t: seg(t, t0, tEmerge), x: w.s[0], y: w.s[1], angle: pos.angle, scale: 1.1, z: -1 });
          const attacking = w.atk && pos.arrived;
          return A(worm, { anim: attacking ? 'attack' : 'walk', t: phs, x: pos.x, y: pos.y, angle: pos.angle, scale: 1.1, z: -1 });
        }),
      ],
    }),
  }),
};

export const unavailable = {
  run: 'O Parasita não possui corrida.',
};
