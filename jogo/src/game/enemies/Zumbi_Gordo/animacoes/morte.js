/**
 * ANIMAÇÕES DE MORTE (4 identificadores independentes)
 *   morte_1_tras      — queda para trás    (cai de costas, olhando para cima)
 *   morte_2a_esquerda — queda para a esquerda (cai sobre o lado esquerdo do personagem)
 *   morte_2b_direita  — queda para a direita  (espelho desenhado da 2A)
 *   morte_3_frente    — queda para a frente   (cai de bruços)
 *
 * Todas têm 12 quadros: tropeço (0-2), queda (3-6), impacto com balanço da
 * barriga (7), acomodação (8-11). O último quadro é mantido enquanto o
 * cadáver fica no chão e depois some com fade (controlado por ZumbiGordo).
 *
 * As direções são relativas ao personagem (esquerda = lado esquerdo dele, -Y
 * quando olha para +X). A escolha entre as 4 é sorteada em ZumbiGordo.morrer().
 */
import { interpolarChaves, espelharPose } from '../desenho/poses.js';
import { definirAnimacao, bracos, PI } from './_comum.js';

/* ------------------------------ 1) PARA TRÁS ------------------------------ */
const T_FINAL = {
  torso: { x: -4, sx: 1.06, sy: 1.02, barriga: 1.04, vista: 'peito', colar: -27, hem: 0 },
  cabeca: { x: -42, rot: 0, vista: 'rosto', boca: 0 },
  ombroE: [-16, -33], ombroD: [-16, 33], quadrilE: [24, -17], quadrilD: [24, 17],
  ...bracos(0.95, 0.2, 1, 1, 1, 0.3),
  pernaE: { x: 55, y: -25, rot: -0.3, esc: 0.9, jy: -4 },
  pernaD: { x: 55, y: 25, rot: 0.3, esc: 0.9, jy: 4 },
};

const CH_TRAS = [
  { q: 0, p: {} },
  {
    q: 2,
    p: {
      torso: { x: -5, sx: 0.97, sy: 1.03, barriga: 1.12 }, cabeca: { x: -5, rot: -0.15, boca: 0.3 },
      ...bracos(0.9, 0.3, 0.9, 0.9, 1.06, 1), pernaE: { x: 12, y: -21, esc: 1.08 }, pernaD: { x: 8, y: 21, esc: 1.04 },
    },
  },
  {
    q: 5,
    p: {
      torso: { x: -14, sx: 1.08, sy: 1.02, barriga: 1.1, vista: 'peito', colar: -14 },
      cabeca: { x: -30, rot: 0, vista: 'rosto', boca: 0 },
      ombroE: [-10, -33], ombroD: [-10, 33], quadrilE: [10, -17], quadrilD: [10, 17],
      ...bracos(1.7, 2.4, 0.75, 0.65, 1.1, 1),
      pernaE: { x: 36, y: -25, esc: 1.12 }, pernaD: { x: 34, y: 25, esc: 1.12 },
    },
  },
  {
    q: 7,
    p: {
      ...T_FINAL,
      torso: { x: -8, sx: 1.1, sy: 1.04, barriga: 0.92, vista: 'peito', colar: -24, hem: 0 },
      cabeca: { x: -38, vista: 'rosto' },
      ...bracos(1.1, 0.4, 0.95, 0.9, 1.05, 1),
      pernaE: { x: 48, y: -25, rot: -0.3, esc: 0.95, jy: -4 }, pernaD: { x: 46, y: 25, rot: 0.3, esc: 0.95, jy: 4 },
    },
  },
  { q: 9, p: { ...T_FINAL, torso: { ...T_FINAL.torso, x: -5, sx: 1.08, barriga: 1.0 }, cabeca: { x: -41, vista: 'rosto' }, ...bracos(1.0, 0.35, 1, 1, 1.02, 0.6) } },
  { q: 11, p: T_FINAL },
];

/* ---------------------------- 2A) PARA A ESQUERDA ---------------------------- */
const E_FINAL = {
  torso: { x: 0, y: 8, sx: 1, sy: 0.95, barriga: 1, vista: 'lado', hem: PI / 2, colar: -27 },
  cabeca: { x: 2, y: -31, rot: 0, vista: 'perfil', boca: 0 },
  ombroE: [-2, -24], ombroD: [4, -26], quadrilE: [-2, 24], quadrilD: [3, 22],
  bracoE: { a1: -0.15, a2: 0.35, mao: 0.4, abaixo: 1 }, bracoD: { a1: 0.3, a2: -0.1, mao: 0.3 },
  pernaE: { x: 8, y: 61, rot: 0.1, esc: 0.95, jx: 14, jy: 0 },
  pernaD: { x: 14, y: 57, rot: -0.1, esc: 0.95, jx: 16, jy: 0 },
};

const CH_ESQUERDA = [
  { q: 0, p: {} },
  {
    q: 2,
    p: {
      torso: { x: -1, y: -4, rot: -0.1, barriga: 1.08 }, cabeca: { x: 0, y: -6, rot: -0.25, boca: 0.3 },
      bracoE: { a1: -1.0, a2: -0.5, l1: 0.85, l2: 0.8, esc: 1.06, mao: 1 }, bracoD: { a1: 0.9, a2: 0.5, l1: 0.9, l2: 0.85, esc: 1.06, mao: 1 },
      pernaE: { x: 6, y: -27, esc: 1.05 }, pernaD: { x: -4, y: 14 },
    },
  },
  {
    q: 5,
    p: {
      torso: { x: 0, y: -4, rot: -0.3, sx: 1, sy: 1.04, barriga: 1.08, vista: 'lado', hem: 0.8, colar: -12 },
      cabeca: { x: -2, y: -26, rot: -0.4, vista: 'perfil', boca: 0.3 },
      ombroE: [-3, -26], ombroD: [3, -28], quadrilE: [-3, 14], quadrilD: [0, 12],
      bracoE: { a1: -1.2, a2: -1.6, l1: 0.8, l2: 0.6, esc: 1.06, mao: 1, abaixo: 1 }, bracoD: { a1: 0.9, a2: 0.1, l1: 0.9, l2: 0.9, esc: 1.08, mao: 1 },
      pernaE: { x: 8, y: 20, esc: 1.08, jx: 10 }, pernaD: { x: -2, y: 30, esc: 1.08, jx: 12 },
    },
  },
  {
    q: 7,
    p: {
      ...E_FINAL,
      torso: { x: 0, y: 4, rot: -0.06, sx: 0.96, sy: 1.05, barriga: 0.92, vista: 'lado', hem: PI / 2, colar: -25 },
      cabeca: { x: 0, y: -34, rot: -0.1, vista: 'perfil' },
      bracoE: { a1: -0.4, a2: 0.1, mao: 0.8, abaixo: 1 }, bracoD: { a1: 0.55, a2: 0.25, mao: 0.6 },
      pernaE: { x: 12, y: 66, rot: 0.1, esc: 1 }, pernaD: { x: 18, y: 62, rot: -0.1, esc: 1 },
    },
  },
  { q: 9, p: { ...E_FINAL, torso: { ...E_FINAL.torso, sy: 0.97, barriga: 1.03 }, cabeca: { ...E_FINAL.cabeca, y: -33 } } },
  { q: 11, p: E_FINAL },
];

/* ------------------------------ 3) PARA A FRENTE ------------------------------ */
const F_FINAL = {
  torso: { x: 4, sx: 1.04, sy: 1, barriga: 1, vista: 'costas', colar: -27, hem: PI, inv: 1, pele: 0.7 },
  cabeca: { x: 46, rot: 0, vista: 'nuca', boca: 0 },
  ombroE: [16, -33], ombroD: [16, 33], quadrilE: [-24, -17], quadrilD: [-24, 17],
  ...bracos(1.25, 0.25, 1, 1, 1, 0.3),
  pernaE: { x: -56, y: -25, rot: PI - 0.25, esc: 0.85, jy: -4 },
  pernaD: { x: -56, y: 25, rot: PI + 0.25, esc: 0.85, jy: 4 },
};

const CH_FRENTE = [
  { q: 0, p: {} },
  {
    q: 2,
    p: {
      torso: { x: 4, barriga: 1.1 }, cabeca: { x: 4, rot: 0.1, boca: 0.2 },
      ...bracos(0.3, -0.4, 1.1, 1.05, 1.06, 1), pernaE: { x: 8 }, pernaD: { x: -6 },
    },
  },
  {
    q: 5,
    p: {
      torso: { x: 8, sx: 1.04, sy: 1.02, barriga: 1.05, inv: 0.5, vista: 'costas', hem: 1.6, colar: -14, pele: 0.85 },
      cabeca: { x: 34, vista: 'nuca', boca: 0 },
      ombroE: [8, -33], ombroD: [8, 33], quadrilE: [-10, -17], quadrilD: [-10, 17],
      ...bracos(0.5, 0.05, 1.05, 1.05, 1.12, 1),
      pernaE: { x: -32, y: -24, rot: 1.6, esc: 1.12 }, pernaD: { x: -34, y: 24, rot: 4.6, esc: 1.12 },
    },
  },
  {
    q: 7,
    p: {
      ...F_FINAL,
      torso: { x: 6, sx: 1.1, sy: 1.04, barriga: 0.9, vista: 'costas', hem: PI, inv: 1, colar: -25, pele: 0.7 },
      cabeca: { x: 48, vista: 'nuca' },
      ...bracos(1.1, 0.1, 1.05, 1.05, 1.05, 1),
      pernaE: { x: -54, y: -25, rot: PI - 0.25, esc: 0.9 }, pernaD: { x: -54, y: 25, rot: PI + 0.25, esc: 0.9 },
    },
  },
  { q: 9, p: { ...F_FINAL, torso: { ...F_FINAL.torso, sx: 1.06, barriga: 1.0 }, cabeca: { x: 47, vista: 'nuca' } } },
  { q: 11, p: F_FINAL },
];

const descMorte = {
  inicio: 'Estado MORRENDO (ZumbiGordo.morrer() sorteia uma das 4 mortes; pode-se escolher a variante).',
  termino: 'Último quadro mantido (cadáver 3-5 s), depois fade e remoção da lista de objetos ativos.',
  transicoes: ['Nenhuma (somente CADAVER -> DESAPARECENDO -> REMOVIDO)'],
};

export const morte_1_tras = definirAnimacao('morte_1_tras', {
  ...descMorte,
  descricao: 'Queda para trás: cai de costas, braços jogados para cima, cabeça batendo no chão.',
  gerarPose: (i) => interpolarChaves(CH_TRAS, i),
});

export const morte_2a_esquerda = definirAnimacao('morte_2a_esquerda', {
  ...descMorte,
  descricao: 'Queda para a esquerda: tomba sobre o lado esquerdo do personagem, joelhos dobrados.',
  gerarPose: (i) => interpolarChaves(CH_ESQUERDA, i),
});

export const morte_2b_direita = definirAnimacao('morte_2b_direita', {
  ...descMorte,
  descricao: 'Queda para a direita: tomba sobre o lado direito (espelho desenhado da 2A).',
  gerarPose: (i) => espelharPose(interpolarChaves(CH_ESQUERDA, i)),
});

export const morte_3_frente = definirAnimacao('morte_3_frente', {
  ...descMorte,
  descricao: 'Queda para a frente: tropeça, tomba de bruços com os braços à frente.',
  gerarPose: (i) => interpolarChaves(CH_FRENTE, i),
});
