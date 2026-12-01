import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, easeOut, bump } from '../../../../shared/zombieBase.js';
import { target, targetScene } from '../../../../shared/props.js';
import { travel } from '../../../../shared/motion.js';
import { RELEASE_SLOT } from './draw.js';
import stain from './assets/effects/blood-stain.js';
import egg from './assets/creatures/egg.js';
import hatchling from './assets/creatures/hatchling.js';

const LAND = [-26, -24];   // onde o ovo pousa
const TARGET = [38, -22];  // alvo demonstrativo para o filhote

// Animações EXCLUSIVAS do Incubador.
export const animations = {
  idle: idleAnim({ duration: 2.2, sway: 0.4, description: 'Respira devagar; os ovos tremem na bolsa.',
    extra: (t) => ({ special: 0.15 + 0.15 * Math.sin(t * TAU), mouth: 0.3 }) }),
  walk: walkAnim({ duration: 1.3, speed: 18, bob: 0.4, extra: () => ({ special: 0.1, mouth: 0.2 }) }),
  attack: attackAnim({ duration: 0.85, windup: 0.35, hit: 0.55, lunge: 3, cam: [8, 0], scene: targetScene(27, 0.55),
    description: 'Golpe desajeitado com os braços finos.' }),
  hurt: hurtAnim({ knock: 3, extra: () => ({ mouth: 0.8 }) }),
  death: deathAnim({ stain, fade: 1.4, stainAt: 0.1 }),
  special: makeAnim({
    id: 'special', label: 'Liberar ovo → eclosão → filhote (special)', loop: false, hold: 1.4, duration: 6.4, zoom: 0.62, cam: [6, -8],
    description: 'A bolsa se contrai, um ovo é liberado, pousa, racha e ECLODE por completo (sem cortes). O filhote sai e segue como personagem independente até o alvo.',
    pose: (t) => ({ special: bump(t, 0, 0.14) + 0.2, charge: t >= 0.11 ? 1 : 0, mouth: bump(t, 0.03, 0.14), walk: 0, kx: Math.sin(t * 120) * 0.4 * bump(t, 0.02, 0.1) }),
    scene: (t) => {
      const rel = seg(t, 0.11, 0.25), hatch = seg(t, 0.25, 0.62), done = t >= 0.62;
      const pos = travel([LAND[0] + 9, LAND[1] + 0.5], TARGET, 0.64, 0.92, t);
      const eggLayer = t < 0.11 ? null : t < 0.25
        ? A(egg, { anim: 'release', t: rel, x: lerp(RELEASE_SLOT[0], LAND[0], easeOut(rel)), y: lerp(RELEASE_SLOT[1], LAND[1], easeOut(rel)), z: -1 })
        : A(egg, { anim: 'hatch', t: hatch, x: LAND[0], y: LAND[1], z: -2, angle: 0, params: { worm: !done } });
      return {
        layers: [
          target(TARGET[0] + 8, TARGET[1], { flash: pos.arrived ? bump(t, 0.93, 0.96) + bump(t, 0.98, 1) : 0 }),
          eggLayer,
          done ? A(hatchling, { anim: pos.arrived ? 'attack' : 'walk', t: (t * 9) % 1, x: pos.x, y: pos.y, angle: pos.angle, scale: 1.2, z: -1 }) : null,
        ],
      };
    },
  }),
};

export const unavailable = {
  run: 'O Incubador não possui corrida.',
};
