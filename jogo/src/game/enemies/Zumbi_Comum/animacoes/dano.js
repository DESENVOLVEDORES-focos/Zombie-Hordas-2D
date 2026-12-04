/**
 * ANIMAÇÃO: RECEBENDO DANO  (id: 'dano')
 * 4 quadros, sem loop. O impacto empurra o corpo para trás, a cabeça
 * estala e os braços abrem; depois o zumbi recupera o equilíbrio.
 */

import { definirAnimacao } from './_base.js';
import { poseBase, mesclar } from '../sprites/modelo_pose.js';

const QUADROS = [
  // 0 — impacto
  {
    tronco: { S: [-1.6, 0.6], P: [-2.6, 0], rot: -0.2 },
    cabeca: { x: 0.8, y: -0.8, rot: -0.35 },
    bracoE: { mao: [12, -17], z: 0.6, abertura: 1 },
    bracoD: { mao: [14, 15.5], z: 0.5, abertura: 1 },
    pernaE: { pe: [-7, -5.6] }, pernaD: { pe: [6, 5.8] },
    cabelo: { onda: 2.5 },
  },
  // 1 — pico da reação
  {
    tronco: { S: [-2.6, 1.2], P: [-3.2, 0.3], rot: -0.32 },
    cabeca: { x: -0.4, y: -2.2, rot: -0.6 },
    bracoE: { mao: [4, -20], z: 0.9, abertura: 1 },
    bracoD: { mao: [8, 18.5], z: 0.8, abertura: 1 },
    pernaE: { pe: [-8, -6.2] }, pernaD: { pe: [5, 6.2] },
    cabelo: { onda: -2.5 },
  },
  // 2 — recuperação
  {
    tronco: { S: [-0.4, 0.8], P: [-1.4, 0], rot: -0.12 },
    cabeca: { x: 2.2, y: -0.2, rot: -0.15 },
    bracoE: { mao: [16, -13.5], z: 0.5, abertura: 0.8 },
    bracoD: { mao: [17, 12.5], z: 0.4, abertura: 0.7 },
    pernaE: { pe: [-5, -5.8] }, pernaD: { pe: [4, 5.8] },
    cabelo: { onda: 1 },
  },
  // 3 — quase a postura normal
  {
    tronco: { S: [0.6, 0.5], P: [-0.8, 0], rot: -0.04 },
    cabeca: { x: 3.0, y: 0.6, rot: 0.1 },
    bracoE: { mao: [21, -9.5], z: 0.4, abertura: 0.6 },
    bracoD: { mao: [19, 9], z: 0.3, abertura: 0.4 },
    pernaE: { pe: [-3, -5.7] }, pernaD: { pe: [3, 5.7] },
  },
];

export function poseDano(sexo, i) {
  return mesclar(poseBase(sexo), QUADROS[i]);
}

export const DANO = definirAnimacao({
  id: 'dano',
  nome: 'Recebendo dano',
  descricao: 'Reação ao impacto: corpo recua, cabeça estala, braços abrem.',
  arquivo: 'animacoes/dano.js',
  condicaoInicio: 'receberDano() com vida restante > 0.',
  condicaoTermino: 'Ao exibir o último quadro; volta ao estado anterior de locomoção.',
  transicoes: ['caminhada', 'corrida', 'ataque', 'mordida', 'dano', 'morte_1', 'morte_2a', 'morte_2b', 'morte_3'],
  gerarPose: (i, sexo) => poseDano(sexo, i),
});
