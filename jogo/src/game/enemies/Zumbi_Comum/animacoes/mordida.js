/**
 * ANIMAÇÃO: MORDENDO  (id: 'mordida')
 * 8 quadros, sem loop. O corpo se projeta em direção à vítima, as mãos a
 * seguram e a cabeça avança para morder, sacudindo de um lado ao outro.
 *   0 aproximação · 1 bote · 2 boca aberta · 3 IMPACTO (mandíbula fecha)
 *   4–5 sacudida · 6 recuo · 7 recuperação
 */

import { definirAnimacao } from './_base.js';
import { poseBase, mesclar } from '../sprites/modelo_pose.js';

const QUADROS = [
  {
    tronco: { S: [2.4, 0.3], P: [-0.4, 0] },
    cabeca: { x: 5.6, y: 0.6, rot: 0.1, boca: 0 },
    bracoE: { mao: [23, -8], z: 0.4, abertura: 0.9 },
    bracoD: { mao: [22, 8], z: 0.4, abertura: 0.9 },
    pernaE: { pe: [-7, -5.8] }, pernaD: { pe: [9, 5.8], z: 0.4 },
  },
  {
    tronco: { S: [4.4, 0.4], P: [0.6, 0] },
    cabeca: { x: 8.6, y: 0.6, rot: 0.05, boca: 0.25 },
    bracoE: { mao: [28, -7], z: 0.5, abertura: 1 },
    bracoD: { mao: [28, 7.5], z: 0.5, abertura: 1 },
    pernaE: { pe: [-10, -6] }, pernaD: { pe: [12, 6], z: 0.6 },
  },
  {
    tronco: { S: [5.4, 0.4], P: [1.0, 0] },
    cabeca: { x: 12.0, y: 0.5, rot: 0.03, boca: 1 },
    bracoE: { mao: [27, -7.5], z: 0.5, abertura: 1 },
    bracoD: { mao: [27, 8], z: 0.5, abertura: 1 },
    pernaE: { pe: [-10.5, -6] }, pernaD: { pe: [12.5, 6] },
  },
  {
    tronco: { S: [5.4, 0.9], P: [1.0, 0], rot: 0.08 },
    cabeca: { x: 11.4, y: 2.0, rot: 0.4, boca: 0.45 },
    bracoE: { mao: [26, -8], z: 0.5, abertura: 0.8 },
    bracoD: { mao: [26, 7.5], z: 0.5, abertura: 0.8 },
    pernaE: { pe: [-10.5, -6] }, pernaD: { pe: [12.5, 6] },
  },
  {
    tronco: { S: [5.4, -0.2], P: [1.0, 0], rot: -0.1 },
    cabeca: { x: 11.8, y: -1.9, rot: -0.42, boca: 0.9 },
    bracoE: { mao: [26, -8.5], z: 0.5, abertura: 0.8 },
    bracoD: { mao: [26, 7], z: 0.5, abertura: 0.8 },
    pernaE: { pe: [-10.5, -6] }, pernaD: { pe: [12.5, 6] },
  },
  {
    tronco: { S: [5.2, 0.7], P: [1.0, 0], rot: 0.08 },
    cabeca: { x: 11.2, y: 1.8, rot: 0.36, boca: 0.5 },
    bracoE: { mao: [25.5, -8], z: 0.5, abertura: 0.8 },
    bracoD: { mao: [25.5, 7.5], z: 0.5, abertura: 0.8 },
    pernaE: { pe: [-10, -6] }, pernaD: { pe: [12, 6] },
  },
  {
    tronco: { S: [3.6, 0.4], P: [0.2, 0] },
    cabeca: { x: 8.0, y: 0.6, rot: 0.1, boca: 0.15 },
    bracoE: { mao: [24, -8.5], z: 0.4, abertura: 0.7 },
    bracoD: { mao: [23, 8.5], z: 0.4, abertura: 0.7 },
    pernaE: { pe: [-8, -5.8] }, pernaD: { pe: [10, 5.8] },
  },
  {
    tronco: { S: [2.0, 0.3], P: [-0.6, 0] },
    cabeca: { x: 5.0, y: 0.7, rot: 0.16, boca: 0 },
    bracoE: { mao: [23, -9], z: 0.35, abertura: 0.6 },
    bracoD: { mao: [21, 8.5], z: 0.25, abertura: 0.4 },
    pernaE: { pe: [-5, -5.8] }, pernaD: { pe: [6, 5.8] },
  },
];

export const MORDIDA = definirAnimacao({
  id: 'mordida',
  nome: 'Mordendo',
  descricao: 'Aproxima o corpo da vítima, agarra e morde sacudindo a cabeça.',
  arquivo: 'animacoes/mordida.js',
  condicaoInicio: 'morder() — vítima encostada (alcance de mordida).',
  condicaoTermino: 'Ao exibir o último quadro; volta ao estado anterior de locomoção.',
  transicoes: ['caminhada', 'corrida', 'dano', 'morte_1', 'morte_2a', 'morte_2b', 'morte_3'],
  gerarPose: (i, sexo) => mesclar(poseBase(sexo), QUADROS[i]),
});
