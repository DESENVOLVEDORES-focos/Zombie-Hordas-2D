import { idleAnim, walkAnim, attackAnim, hurtAnim, deathAnim, makeAnim, A, D, TAU, seg, lerp, smooth, easeOut, bump } from '../../../shared/zombieBase.js';
import { targetScene } from '../../../shared/props.js';
import stain from './assets/effects/blood-stain.js';
import armorRegrowth from './assets/effects/armor-regrowth.js';
import plateShard from './assets/effects/plate-shard.js';

const timer = (u) => D((ctx) => {
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#ffb35a'; ctx.beginPath(); ctx.arc(0, 0, 27, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
  const a = -Math.PI / 2 + TAU * u; ctx.fillStyle = '#fff0c8'; ctx.beginPath(); ctx.arc(Math.cos(a) * 27, Math.sin(a) * 27, 2, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,180,0.95)'; ctx.font = 'bold 4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('intervalo sem dano', 0, 34);
}, { z: -2 });

// Animações EXCLUSIVAS da Carapaça.
export const animations = {
  idle: idleAnim({ duration: 2.4, sway: 0.4, description: 'Respira devagar; as placas rangem e se movem levemente.', extra: () => ({ armor: 1 }) }),
  walk: walkAnim({ duration: 1.4, speed: 15, bob: 0.8, extra: () => ({ armor: 1 }) }),
  attack: attackAnim({ duration: 0.85, windup: 0.35, hit: 0.52, lunge: 5, back: 0.35, cam: [12, 0], scene: targetScene(36, 0.52),
    extra: (t) => ({ armor: 1, mouth: bump(t, 0.3, 0.7) }), description: 'Garras e mordida de mandíbulas.' }),
  hurt: hurtAnim({
    knock: 3, twist: 0.15, duration: 0.7,
    description: 'Ao ser atingida, duas placas das costas rachaduras se partem e voam (fragmentos separados); a armadura fica danificada.',
    extra: (t) => ({ armor: lerp(1, 0.66, smooth(seg(t, 0.05, 0.3))) }),
    scene: (t) => ({ layers: [
      A(plateShard, { space: 'body', x: -4, y: 6, t: seg(t, 0.05, 0.65), scale: 1.3, z: 2, alpha: t >= 0.05 ? 1 : 0, params: { dir: 1.2 } }),
      A(plateShard, { space: 'body', x: 2, y: -10, t: seg(t, 0.12, 0.72), scale: 1.2, z: 2, alpha: t >= 0.12 ? 1 : 0, params: { dir: -1.4 } }),
    ] }),
  }),
  death: deathAnim({ stain, fade: 1.8, spin: 0.25, stainAt: 0.1, extra: (t) => ({ armor: lerp(0.7, 0.3, t) }) }),
  special: makeAnim({
    id: 'special', label: 'Regeneração de armadura (special)', loop: false, hold: 1.4, duration: 5.2, zoom: 0.95,
    description: 'Armadura danificada (poucas placas). Após um intervalo sem dano (anel de contagem), as placas voltam a crescer uma a uma, brilhando em âmbar até se firmarem.',
    pose: (t) => ({ armor: lerp(0.18, 1, smooth(seg(t, 0.52, 0.92))), walk: 0, mouth: bump(t, 0.55, 0.9) * 0.4, sx: 1 + 0.02 * bump(t, 0.5, 0.95), sy: 1 + 0.02 * bump(t, 0.5, 0.95) }),
    scene: (t) => ({
      layers: [
        t > 0.1 && t < 0.52 ? timer(seg(t, 0.1, 0.5)) : null,
        A(armorRegrowth, { t: seg(t, 0.5, 0.95), params: { k: seg(t, 0.5, 0.95) }, x: 0, y: 0, scale: 1.4, z: 2, alpha: t > 0.5 && t < 0.97 ? 1 : 0 }),
      ],
    }),
  }),
};

export const unavailable = {
  run: 'A Carapaça não possui corrida.',
};
