/**
 * ANIMAÇÃO: mordida  (id: "mordida")
 * O corpo se projeta para a frente em direção à vítima: braços agarram, o
 * tronco se inclina, a cabeça avança com a mandíbula aberta (quadros 2-3),
 * fecha a mordida (quadro 4, impacto), sacode de um lado para o outro
 * (quadro 5) e recua.
 */
import { pose } from '../desenho/poses.js';
import { definirAnimacao, bracos } from './_comum.js';

const POSES = [
  { torso: { x: 0 }, cabeca: { x: -1 }, ...bracos(0.55, -0.35, 1, 1, 1, 0.5) },
  {
    torso: { x: 2 }, cabeca: { x: 2 }, ...bracos(0.45, -0.4, 1.05, 1.05, 1.04, 1),
    pernaE: { x: 3 }, pernaD: { x: -2 },
  },
  {
    torso: { x: 6, sx: 1.02, rot: 0.04, barriga: 1.04 }, cabeca: { x: 11, boca: 0.45 }, ...bracos(0.3, -0.65, 1.12, 1.08, 1.06, 1),
    pernaE: { x: 10, y: -21 }, pernaD: { x: -6, y: 21 },
  },
  {
    torso: { x: 10, sx: 1.03, rot: 0.05, barriga: 1.07 }, cabeca: { x: 21, boca: 1 }, ...bracos(0.22, -0.7, 1.16, 1.1, 1.08, 1),
    pernaE: { x: 14, y: -21 }, pernaD: { x: -9, y: 21 },
  },
  {
    torso: { x: 11, sx: 1.02, rot: 0.04, barriga: 1.04 }, cabeca: { x: 22, boca: 0.1, rot: 0.18 }, ...bracos(0.22, -0.7, 1.16, 1.1, 1.08, 1),
    pernaE: { x: 14, y: -21 }, pernaD: { x: -9, y: 21 },
  },
  {
    torso: { x: 10, rot: 0.02 }, cabeca: { x: 20, y: -2, boca: 0.35, rot: -0.28 }, ...bracos(0.25, -0.68, 1.14, 1.09, 1.07, 1),
    pernaE: { x: 13, y: -21 }, pernaD: { x: -8, y: 21 },
  },
  {
    torso: { x: 6 }, cabeca: { x: 14, y: 1.5, boca: 0.15, rot: 0.2 }, ...bracos(0.35, -0.5, 1.08, 1.05, 1.04, 0.8),
    pernaE: { x: 7 }, pernaD: { x: -4 },
  },
  { torso: { x: 2 }, cabeca: { x: 3 }, ...bracos(0.5, -0.35, 1.02, 1.02, 1.01, 0.55) },
];

export const mordida = definirAnimacao('mordida', {
  descricao: 'O corpo avança sobre a vítima: braços agarram, cabeça investe com a boca aberta, fecha e sacode.',
  inicio: 'Estado MORDENDO (comando morder()).',
  termino: 'Ao fim dos 8 quadros: volta ao estado anterior.',
  transicoes: ['dano (interrompe, se configurado)', 'morte_*', 'caminhada', 'corrida'],
  quadroDeImpacto: 4,
  gerarPose: (i) => pose(POSES[i]),
});
