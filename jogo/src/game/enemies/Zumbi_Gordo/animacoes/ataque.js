/**
 * ANIMAÇÃO: ataque  (id: "ataque")
 * Golpe corpo a corpo pesado usando os dois braços: o zumbi recua o tronco e
 * ergue os braços para trás (quadros 1-2, segurados), desce com força
 * (quadro 3, rápido) e esmaga à frente (quadros 4-5, segurados), recuperando
 * devagar. O instante do impacto é o quadro 4 (~50% da duração).
 */
import { pose } from '../desenho/poses.js';
import { definirAnimacao, bracos } from './_comum.js';

const POSES = [
  // 0 — pose inicial
  { torso: { x: -1 }, cabeca: { x: -3 }, ...bracos(0.55, -0.35, 1, 1, 1, 0.5) },
  // 1 — começa a armar o golpe
  {
    torso: { x: -3, rot: -0.05, sx: 1.02, sy: 1.02 }, cabeca: { x: -5, rot: -0.06 }, ...bracos(0.8, 2.3, 0.9, 0.85, 1.06, 1),
    pernaE: { x: 2, y: -22 }, pernaD: { x: -3, y: 22 },
  },
  // 2 — braços no ponto mais alto (mais perto da câmera)
  {
    torso: { x: -6, rot: -0.1, sx: 1.04, sy: 1.04, barriga: 1.06 }, cabeca: { x: -8, rot: -0.12 }, ...bracos(0.95, 2.6, 0.8, 0.75, 1.1, 1),
    pernaE: { x: 4, y: -24 }, pernaD: { x: -6, y: 24 },
  },
  // 3 — descida rápida
  {
    torso: { x: 3, rot: 0.04, sx: 1, sy: 1, barriga: 0.97 }, cabeca: { x: 0, rot: 0.04 }, ...bracos(0.8, 0.2, 1.04, 1.04, 1.1, 0.9),
    pernaE: { x: 9, y: -23 }, pernaD: { x: -6, y: 23 },
  },
  // 4 — IMPACTO
  {
    torso: { x: 9, sx: 0.96, sy: 1.04, barriga: 1.12 }, cabeca: { x: 7 }, ...bracos(0.35, -0.7, 1.1, 1.1, 1.12, 0.65),
    pernaE: { x: 14, y: -22 }, pernaD: { x: -9, y: 22 },
  },
  // 5 — peso do golpe, tronco ainda inclinado
  {
    torso: { x: 7, sx: 0.98, sy: 1.02, barriga: 0.95 }, cabeca: { x: 5, rot: 0.03 }, ...bracos(0.45, -0.55, 1.08, 1.06, 1.08, 0.7),
    pernaE: { x: 12, y: -22 }, pernaD: { x: -8, y: 22 },
  },
  // 6 — recupera
  { torso: { x: 3, barriga: 1.03 }, cabeca: { x: 0 }, ...bracos(0.5, -0.35, 1.03, 1.03, 1.03, 0.55), pernaE: { x: 5 }, pernaD: { x: -3 } },
  // 7 — quase na pose inicial
  { torso: { x: 0.5 }, cabeca: { x: -2 }, ...bracos(0.55, -0.35, 1, 1, 1, 0.5) },
];

export const ataque = definirAnimacao('ataque', {
  descricao: 'Golpe pesado com os dois braços: arma para trás, desce e esmaga à frente.',
  inicio: 'Estado ATACANDO (comando atacar()).',
  termino: 'Ao fim dos 8 quadros: volta ao estado anterior (caminhando/correndo/parado).',
  transicoes: ['dano (interrompe, se configurado)', 'morte_*', 'caminhada', 'corrida'],
  quadroDeImpacto: 4,
  gerarPose: (i) => pose(POSES[i]),
});
