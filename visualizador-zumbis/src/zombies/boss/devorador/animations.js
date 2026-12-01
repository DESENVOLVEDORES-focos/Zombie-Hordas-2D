import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, TAU, seg, lerp, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { target, player, targetScene } from '../../../shared/props.js';
import { MOUTH_X } from './draw.js';
import stain from './assets/effects/blood-stain.js';
import suctionCone from './assets/effects/suction-cone.js';
// Projéteis de OUTROS personagens, usados só como figurantes que podem ser sugados:
import fireProjectile from '../../base-e-pressao/incendiario/assets/projectiles/fire-projectile.js';
import acidSpit from '../../controle-e-suporte/ataque-a-distancia/cuspidor/assets/projectiles/acid-spit.js';

const SHOTS = [
  { asset: fireProjectile, x0: 150, y0: -46, t0: 0.18, t1: 0.62 },
  { asset: acidSpit, x0: 158, y0: 40, t0: 0.26, t1: 0.7 },
  { asset: fireProjectile, x0: 140, y0: 14, t0: 0.4, t1: 0.82 },
  { asset: acidSpit, x0: 150, y0: -16, t0: 0.5, t1: 0.9 },
];
const shotPos = (s, u) => ({ x: lerp(s.x0, MOUTH_X + 6, u * u), y: lerp(s.y0, 0, Math.pow(u, 1.4)) });

// Animações EXCLUSIVAS do Devorador (boss).
export const animations = {
  idle: idleAnim({ duration: 2.8, sway: 0.4, zoom: 1, description: 'A boca respira abrindo e fechando; os dentes giram devagar.',
    extra: (t) => ({ mouth: 0.15 + 0.13 * Math.sin(t * TAU), special: 0.1 }) }),
  walk: walkAnim({ duration: 1.8, speed: 12, bob: 1.2, description: 'Passos de colosso; o corpo balança e a boca baba.',
    extra: (t) => ({ mouth: 0.22 + 0.1 * Math.sin(t * TAU * 2) }) }),
  attack: attackAnim({
    label: 'Ataque (mordida)', duration: 1.1, windup: 0.4, hit: 0.56, lunge: 10, back: 0.3, cam: [26, 0], zoom: 0.85, scene: targetScene(66, 0.56),
    description: 'Recua, abre a boca ao máximo e avança fechando as mandíbulas contra o alvo.',
    extra: (t) => ({ mouth: t < 0.4 ? smooth(seg(t, 0.15, 0.4)) : t < 0.6 ? 1 - smooth(seg(t, 0.52, 0.6)) * 0.85 : 0.15 + 0.2 * (1 - seg(t, 0.6, 1)), swing: 0.3 * bump(t, 0.4, 0.7) }),
  }),
  hurt: hurtAnim({ knock: 3, twist: 0.06, duration: 0.7, extra: () => ({ mouth: 0.7 }) }),
  death: deathAnim({ stain, fade: 2.6, spin: 0.2, stainAt: 0.1, zoom: 1, description: 'Desaba lentamente; o corpo some e uma enorme mancha de sangue permanece.' }),
  special: makeAnim({
    id: 'special', label: 'Sucção (special)', loop: false, hold: 1.4, duration: 4.4, zoom: 0.62, cam: [62, 0],
    description: 'Abre a boca e aspira: um cone (triângulo) liga o alvo à boca; o alvo e o jogador são arrastados e os projéteis em voo (fogo e ácido) também são sugados em curva, encolhendo ao entrar na boca.',
    pose: (t) => ({
      mouth: smooth(seg(t, 0, 0.15)) * (1 - smooth(seg(t, 0.9, 1))), special: smooth(seg(t, 0.05, 0.25)) * (1 - smooth(seg(t, 0.9, 1))),
      fx: -4 * smooth(seg(t, 0.05, 0.25)) * (1 - smooth(seg(t, 0.9, 1))), kx: t > 0.15 && t < 0.9 ? Math.sin(t * 160) * 0.7 : 0, walk: 0,
    }),
    scene: (t) => {
      const on = t > 0.12 && t < 0.92, fade = smooth(seg(t, 0.12, 0.2)) * (1 - smooth(seg(t, 0.88, 0.95)));
      const drag = smooth(seg(t, 0.25, 0.9));
      const layers = [
        A(suctionCone, { space: 'body', x: MOUTH_X + 3, t: (t * 2) % 1, z: -2, alpha: on ? fade : 0 }),
        target(lerp(124, 62, drag), 0, { shakeY: Math.sin(t * 60) * 1.4 * drag, z: -1 }),
        player(lerp(112, 60, drag * 0.9), -34 + 18 * drag, { aim: Math.PI, z: -1 }),
      ];
      SHOTS.forEach((s, i) => {
        const u = seg(t, s.t0, s.t1); if (u <= 0 || u >= 1) return;
        const p = shotPos(s, u), q = shotPos(s, Math.min(1, u + 0.02));
        layers.push(A(s.asset, { x: p.x, y: p.y, angle: Math.atan2(q.y - p.y, q.x - p.x), t: (t * 6 + i * 0.2) % 1, scale: 1.6 * lerp(1, 0.3, smooth(seg(u, 0.72, 1))), alpha: 1 - seg(u, 0.93, 1), z: 3 }));
      });
      return { layers };
    },
  }),
};

export const unavailable = {
  run: 'O Devorador não possui corrida.',
};
