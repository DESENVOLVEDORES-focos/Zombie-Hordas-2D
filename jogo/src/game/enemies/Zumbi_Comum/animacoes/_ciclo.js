/**
 * ANIMAÇÕES — CICLO DE PASSADA (compartilhado por caminhada e corrida)
 * ---------------------------------------------------------------------------
 * Gera a pose de um quadro do ciclo de locomoção a partir da fase (0..2π).
 * Braços e pernas alternam (perna direita à frente = braço esquerdo à frente),
 * o tronco gira levemente em sentido contrário ao quadril, a cabeça balança
 * atrasada em relação ao tronco e uma das pernas arrasta um pouco mais
 * (postura irregular de infectado).
 */

import { poseBase, mesclar } from '../sprites/modelo_pose.js';

const PI = Math.PI;

export function poseCiclo(sexo, ph, p) {
  const b = poseBase(sexo);
  const f = sexo === 'feminino';
  const s = Math.sin(ph), c = Math.cos(ph), c2 = Math.cos(2 * ph);
  const torcao = p.torcao * s;
  return mesclar(b, {
    tronco: {
      S: [1.0 + p.inclina + 0.25 * p.bob * c2, 0.45 + 0.5 * p.bob * Math.sin(ph + 0.5)],
      P: [-1.0 + p.inclina * 0.35, 0.1 * s],
      rot: torcao,
    },
    cabeca: {
      x: 3.4 + p.inclina * 1.5 + 0.35 * p.bob * c2,
      y: 0.9 + 0.55 * p.bob * Math.sin(ph + 0.9),
      rot: 0.22 - torcao * 1.1 + 0.06 * c,
    },
    cabelo: { dir: PI + 0.08 * s, onda: 1.5 * p.bob * Math.sin(ph - 0.9), comp: f ? 15 : 0 },
    bracoE: {
      mao: [p.bracoX + p.bracoSwing * s, -(p.bracoY + 0.8 * s)],
      z: 0.35 + 0.12 * s, abertura: 0.55 + 0.2 * s,
    },
    bracoD: {
      mao: [p.bracoX - 0.8 - p.bracoSwing * s, p.bracoY - 0.4 + 0.8 * s],
      z: 0.2 - 0.08 * s, abertura: 0.3,
    },
    pernaE: {
      pe: [p.passoX - p.passada * p.fatorE * s, -5.6],
      z: Math.max(0, -c) * p.elev * 0.75, rotPe: -0.12 + 0.1 * s,
    },
    pernaD: {
      pe: [p.passoX + p.passada * s, 5.6],
      z: Math.max(0, c) * p.elev, rotPe: 0.1 + 0.08 * s,
    },
  });
}
