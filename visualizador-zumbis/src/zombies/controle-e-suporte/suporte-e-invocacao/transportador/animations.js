import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, seg, lerp, smooth, easeOut, bump } from '../../../../shared/zombieBase.js';
import { target, targetScene } from '../../../../shared/props.js';
import { travel } from '../../../../shared/motion.js';
import { CAGE_SLOTS } from './draw.js';
import stain from './assets/effects/blood-stain.js';
import critter from './assets/creatures/critter.js';

const TINTS = ['#6b5a4a', '#5a5f6b', '#7a5a3a'];
// criatura i: pouso, destino e se ataca o alvo
const C = [
  { land: [-24, -22], end: [44, -20], atk: true },
  { land: [-32, 2], end: [-90, 14], atk: false },
  { land: [-24, 24], end: [44, 22], atk: true },
];

// Animações EXCLUSIVAS do Transportador. As criaturas carregadas são assets (camadas) e
// aparecem sobre a gaiola quando `carried` = true.
const carriedLayers = (t, show = true) => (show ? CAGE_SLOTS.map(([x, y], i) => A(critter, { anim: 'carried', t: (t * 2 + i * 0.33) % 1, x, y, space: 'body', z: 1, scale: 0.85, angle: i * 1.9, params: { tint: TINTS[i] } })) : []);

export const animations = {
  idle: idleAnim({ duration: 2, sway: 0.5, description: 'Ofegante com o peso da gaiola; as criaturas se mexem lá dentro.',
    scene: (t) => ({ layers: carriedLayers(t) }) }),
  walk: walkAnim({ duration: 1.2, speed: 18, bob: 0.7, description: 'Passo pesado e curvado sob a gaiola.',
    scene: (t) => ({ layers: carriedLayers(t) }) }),
  attack: attackAnim({ duration: 0.85, windup: 0.35, hit: 0.55, lunge: 3, cam: [8, 0],
    scene: targetScene(27, 0.55, (t) => carriedLayers(t)), description: 'Soco de luva; a gaiola balança nas costas.' }),
  hurt: hurtAnim({ knock: 3, scene: (t) => ({ layers: carriedLayers(t) }) }),
  death: deathAnim({ stain, fade: 1.4, spin: 0.25, stainAt: 0.1, layers: (t) => carriedLayers(t, t < 0.5) }),
  special: makeAnim({
    id: 'special', label: 'Liberar criaturas (special)', loop: false, hold: 1.4, duration: 5.0, zoom: 0.55, cam: [4, 0],
    description: 'A porta da gaiola abre e 3 criaturas saltam para fora. Depois seguem como personagens independentes (andam, atacam), sem retornar ao Transportador.',
    pose: (t) => ({ special: smooth(seg(t, 0, 0.12)), fx: -2 * bump(t, 0.1, 0.3), walk: 0 }),
    scene: (t) => {
      const layers = [target(52, -20, { flash: t > 0.86 ? bump(t, 0.88, 0.92) : 0 }), target(52, 22, { flash: t > 0.86 ? bump(t, 0.9, 0.94) : 0 })];
      C.forEach((c, i) => {
        const l0 = 0.12 + i * 0.05, l1 = l0 + 0.16;
        if (t < l0) layers.push(A(critter, { anim: 'carried', t: (t * 2 + i * 0.33) % 1, x: CAGE_SLOTS[i][0], y: CAGE_SLOTS[i][1], space: 'body', z: 1, scale: 0.85, angle: i * 1.9, params: { tint: TINTS[i] } }));
        else if (t < l1) {
          const k = seg(t, l0, l1), p = travel(CAGE_SLOTS[i], c.land, l0, l1, t), ang = Math.atan2(c.end[1] - c.land[1], c.end[0] - c.land[0]);
          layers.push(A(critter, { anim: 'leap', t: k, x: p.x, y: p.y, angle: lerp(i * 1.9, ang, easeOut(k)), scale: 1.2, z: 1, params: { tint: TINTS[i] } }));
        } else {
          const p = travel(c.land, c.end, l1, c.atk ? 0.86 : 1.2, t, { keepGoing: !c.atk });
          layers.push(A(critter, { anim: c.atk && p.arrived ? 'attack' : 'walk', t: (t * 11 + i * 0.3) % 1, x: p.x, y: p.y, angle: p.angle, scale: 1.2, z: 0, params: { tint: TINTS[i] } }));
        }
      });
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Transportador não possui corrida: o peso da gaiola o impede.',
};
